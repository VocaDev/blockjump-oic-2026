"use client";
// T5 (Tringa): drop the certificate PDF. It is read and hashed in the browser; it is never uploaded.
import { useRef, useState, type DragEvent } from "react";
import { FileCheck2, FileUp, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { VerifyOutcome } from "@/lib/verify/types";
import { MAX_FILE_BYTES } from "@/lib/checks/input";

export type DroppedFile = { name: string; bytes: Uint8Array };

const isPdf = (b: Uint8Array) => b.length > 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46; // %PDF

export function PdfDrop({
  file,
  onFile,
  pdfResult,
  busy,
  lookup = false,
  other = false,
  neutral = false,
  noGreen = false,
}: {
  file: DroppedFile | null;
  onFile: (f: DroppedFile | null) => void;
  pdfResult?: VerifyOutcome["pdf"];
  busy?: boolean;
  lookup?: boolean;
  /** the dropped file is registered for a different certificate */
  other?: boolean;
  /** the record failed the check: show the file result without green */
  neutral?: boolean;
  /** a red verdict: the file result may be red or plain, never green */
  noGreen?: boolean;
}) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState("");
  const request = useRef(0);

  async function take(f: File | undefined) {
    setErr("");
    if (!f || busy) return;
    const mine = ++request.current;
    if (lookup) onFile(null);
    if (lookup && f.size > MAX_FILE_BYTES) {
      setErr(t("lookup.tooLarge"));
      return;
    }
    let bytes: Uint8Array;
    try { bytes = new Uint8Array(await f.arrayBuffer()); }
    catch { if (mine === request.current) setErr(t("lookup.unreadable")); return; }
    if (mine !== request.current) return;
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
      <h2><FileCheck2 size={18} aria-hidden /> {t(lookup ? "lookup.title" : "pdf.title")}</h2>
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
        <span className="ic" aria-hidden><FileUp size={20} /></span>
        <p>{over ? t("pdf.drop") : t(lookup ? "lookup.intro" : "pdf.intro")}</p>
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
          <FileUp size={16} aria-hidden /> {t("pdf.button")}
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
                <strong className={neutral ? "" : pdfResult === "no_match" ? "vr-bad" : pdfResult === "match_older" || noGreen ? "" : "vr-ok"}>
                  {t(pdfResult === "no_match" && other ? "pdf.result.other" : `pdf.result.${pdfResult}`)}
                </strong>
              )
            )}
            <button type="button" className="vr-btn ghost small" onClick={() => onFile(null)} disabled={busy}>
              <X size={14} aria-hidden /> {t("pdf.clear")}
            </button>
          </div>
        )}
        {err && <p className="vr-err" role="alert">{err}</p>}
      </div>
    </section>
  );
}
