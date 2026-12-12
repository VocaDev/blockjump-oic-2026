"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "./lang";

/** Renders page 1 of a PDF (bytes) to a canvas with pdf.js, so the preview works on every browser, phones included. */
export function PdfPreview({ bytes, label }: { bytes: Uint8Array | null; label: string }) {
  const { L } = useLang();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    if (!bytes) return;
    let cancelled = false;
    let loadingTask: import("pdfjs-dist").PDFDocumentLoadingTask | undefined;
    setState("loading");
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        loadingTask = pdfjs.getDocument({ data: bytes.slice() });
        const doc = await loadingTask.promise;
        const page = await doc.getPage(1);
        const width = box.current?.clientWidth || 500;
        const base = page.getViewport({ scale: 1 });
        const ratio = window.devicePixelRatio || 1;
        const vp = page.getViewport({ scale: (width / base.width) * ratio });
        const c = canvas.current;
        if (!c || cancelled) return;
        c.width = vp.width; c.height = vp.height;
        c.style.width = `${vp.width / ratio}px`; c.style.height = `${vp.height / ratio}px`;
        await page.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp }).promise;
        if (!cancelled) setState("ok");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => { cancelled = true; void loadingTask?.destroy().catch(() => undefined); };
  }, [bytes]);

  return (
    <div ref={box} style={{ maxWidth: 520, width: "100%" }}>
      {state === "loading" && <div className="u-skel" style={{ height: 300 }} aria-label={L("Duke përgatitur pamjen", "Preparing the preview")} />}
      {state === "error" && <p className="u-muted">{L("Pamja paraprake nuk u shfaq, por PDF-ja do të krijohet normalisht.", "The preview did not load, but the PDF will be created as normal.")}</p>}
      <canvas ref={canvas} role="img" aria-label={label} style={{ display: state === "ok" ? "block" : "none", border: "1px solid #e3e6ea", borderRadius: 8, boxShadow: "0 6px 20px rgba(0,0,0,.08)", background: "#fff" }} />
    </div>
  );
}
