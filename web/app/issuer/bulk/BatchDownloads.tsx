"use client";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { CertSummary } from "@/lib/api/types";
import { useLang } from "../_ui/lang";
import { errorText } from "../_ui/hooks";

function download(bytes: Uint8Array, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function BatchDownloads({ certs }: { certs: CertSummary[] }) {
  const { L } = useLang();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(kind: "zip" | "print") {
    setBusy(true); setError("");
    try {
      if (kind === "zip") {
        const { zipSync } = await import("fflate");
        const files: Record<string, Uint8Array> = {};
        for (const cert of certs) files[cert.code + ".pdf"] = await api.certPdf(cert.code);
        download(zipSync(files, { level: 0 }), "application/zip", "certificates.zip");
      } else {
        const { PDFDocument } = await import("pdf-lib");
        const book = await PDFDocument.create();
        for (const cert of certs) {
          const doc = await PDFDocument.load(await api.certPdf(cert.code));
          for (const page of await book.copyPages(doc, doc.getPageIndices())) book.addPage(page);
        }
        download(await book.save(), "application/pdf", "class-print-copy.pdf");
      }
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }
  return <div><div className="u-actions">
    <button className="u-btn" disabled={busy} onClick={() => save("zip")}>{L("Shkarko PDF-të origjinale (.zip)", "Download original PDFs (.zip)")}</button>
    <button className="u-btn ghost" disabled={busy} onClick={() => save("print")}>{L("Kopje e bashkuar për shtyp", "Combined copy for printing")}</button>
  </div>{error && <p role="alert" className="u-alert err">{error}</p>}</div>;
}
