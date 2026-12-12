import { DocumentIssue, MAX_FILE_BYTES } from "./input";
import { referenceCodes } from "./references";

/** Extract selectable PDF text and web links. Scanned images are not transcribed. */
export async function readPdfReferences(bytes: Uint8Array): Promise<{ codes: string[]; links: string[]; text: string }> {
  if (bytes.byteLength > MAX_FILE_BYTES) throw new DocumentIssue("too_large");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: bytes.slice(), useWorkerFetch: false, useSystemFonts: false, useWasm: false, maxImageSize: 0 });
  const pages: string[] = [];
  const links = new Set<string>();
  let length = 0;
  const addLink = (value: unknown) => {
    if (typeof value !== "string" || value.length > 2048 || !/^https?:\/\//i.test(value)) return;
    try { new URL(value); } catch { return; }
    links.add(value);
    if (links.size > 500) throw new DocumentIssue("too_complex");
  };
  async function extract() {
    const doc = await task.promise;
    if (doc.numPages > 100) throw new DocumentIssue("too_complex");
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const reader = page.streamTextContent().getReader();
      const parts: string[] = [];
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        for (const item of chunk.value.items) {
          if (!("str" in item)) continue;
          length += item.str.length + 1;
          if (length > 1_000_000) throw new DocumentIssue("too_complex");
          parts.push(item.str, item.hasEOL ? "\n" : "");
        }
      }
      const text = parts.join("");
      for (const m of text.matchAll(/https?:\/\/[^\s<>"']+/gi)) addLink(m[0].replace(/[.,;:)\]]+$/, ""));
      pages.push(text);
      for (const annotation of await page.getAnnotations()) {
        if (annotation.subtype === "Link") addLink(annotation.url);
      }
      page.cleanup();
    }
    const text = pages.join("\n");
    return { text, links: [...links], codes: referenceCodes([text, ...links].join("\n")) };
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      extract(),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new DocumentIssue("too_complex")), 30_000); }),
    ]);
  } finally {
    clearTimeout(timer);
    await task.destroy();
  }
}
