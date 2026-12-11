"use client";
// T5 (Tringa): drop the certificate PDF. It is read and hashed in the browser; it is never uploaded.
import { useRef, useState, type DragEvent } from "react";
import { useI18n } from "@/lib/i18n";
import type { VerifyOutcome } from "@/lib/verify/types";

export type DroppedFile = { name: string; bytes: Uint8Array };

const isPdf = (b: Uint8Array) => b.length > 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46; // %PDF

export function PdfDrop({
  file,
  onFile,
  pdfResult,
  busy,
}: {
  file: DroppedFile | null;
  onFile: (f: DroppedFile | null) => void;
  pdfResult?: VerifyOutcome["pdf"];
  busy?: boolean;
}) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState("");

  async function take(f: File | undefined) {
    setErr("");
    if (!f) return;
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (!isPdf(bytes)) {
      setErr(t("pdf.notPdf"));
      return;
    }
    onFile({ name: f.name, bytes });
  }

  function drop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    void take(e.dataTransfer.files?.[0]);
  }

  return (
    <section className="vr-card">
      <h2>{t("pdf.title")}</h2>
      <div
        className={`vr-drop${over ? " over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        data-testid="pdf-drop"
      >
        <p>{over ? t("pdf.drop") : t("pdf.intro")}</p>
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          onChange={(e) => {
            void take(e.target.files?.[0]);
            e.target.value = "";
          }}
          data-testid="pdf-input"
        />
        <button type="button" className="vr-btn ghost" onClick={() => input.current?.click()} disabled={busy}>
          {t("pdf.button")}
        </button>
        {file && (
          <div className="vr-file">
            <span className="vr-mono">{file.name}</span>
            {busy ? (
              <span>
                <span className="vr-spin" aria-hidden />
                {t("pdf.checking")}
              </span>
            ) : (
              pdfResult &&
              pdfResult !== "not_given" && (
                <strong className={pdfResult === "no_match" ? "vr-bad" : pdfResult === "match_older" ? "" : "vr-ok"}>
                  {t(`pdf.result.${pdfResult}`)}
                </strong>
              )
            )}
            <button type="button" className="vr-btn ghost small" onClick={() => onFile(null)} disabled={busy}>
              {t("pdf.clear")}
            </button>
          </div>
        )}
        {err && <p className="vr-err" role="alert">{err}</p>}
      </div>
    </section>
  );
}
