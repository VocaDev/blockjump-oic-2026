import { readPdfReferences } from "@/lib/checks/pdf-references";
import { sha256Hex } from "./hash";
import { pdfCandidates } from "./source";

export type PdfCandidates = {
  codes: string[];
  links: string[];
  lookupUnavailable: boolean;
};

export async function inspectPdf(
  bytes: Uint8Array,
  origin: string,
  lookup = pdfCandidates,
  references = readPdfReferences,
): Promise<PdfCandidates> {
  const hash = await sha256Hex(bytes);
  let lookupUnavailable = false;
  let exact: string[] = [];
  try { exact = await lookup(hash); }
  catch { lookupUnavailable = true; }
  const uraCodes = (codes: string[]) => [...new Set(codes.filter(code => /^URA-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)))];
  const codes = uraCodes(exact);
  if (codes.length) return { codes, links: [], lookupUnavailable };

  const parsed = await references(bytes);
  const links = new Set<string>();
  for (const link of parsed.links) {
    try {
      const url = new URL(link);
      if (url.protocol === "https:" && url.origin !== origin && !url.username && !url.password)
        links.add(url.href);
    } catch { /* malformed URL */ }
  }
  return { codes: uraCodes(parsed.codes), links: [...links], lookupUnavailable };
}
