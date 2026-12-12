"use client";
import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { DocumentIssue } from "@/lib/checks/input";
import { inspectPdf, type PdfCandidates } from "@/lib/verify/pdf-lookup";
import { PdfDrop, type DroppedFile } from "./PdfDrop";

export type SelectedPdf = { code: string; file: DroppedFile; links: string[] };

export function UnknownPdf({ links, unavailable = false }: { links: string[]; unavailable?: boolean }) {
  const { t } = useI18n();
  return (
    <section className="vr-card" role="status" data-verdict={unavailable ? "lookup_error" : "unregistered"}>
      <h2>{t(unavailable ? "lookup.unavailable" : "lookup.unknown")}</h2>
      <p>{t(unavailable ? "lookup.retry" : "lookup.unknownHelp")}</p>
      {links.length > 0 && <>
        <p>{t("lookup.links")}</p>
        <ul>{links.map(link => <li key={link}><a className="vr-link" style={{ overflowWrap: "anywhere" }} href={link} target="_blank" rel="noopener noreferrer">{link}</a></li>)}</ul>
      </>}
    </section>
  );
}

export function PdfLookup({ onSelect }: { onSelect: (pdf: SelectedPdf) => void }) {
  const { t } = useI18n();
  const [file, setFile] = useState<DroppedFile | null>(null);
  const [result, setResult] = useState<PdfCandidates | null>(null);
  const [errorKey, setErrorKey] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef(0);

  async function inspect(file: DroppedFile | null) {
    const mine = ++request.current;
    setFile(file);
    setResult(null);
    setErrorKey("");
    setBusy(!!file);
    if (!file) return;
    try {
      const result = await inspectPdf(file.bytes, window.location.origin);
      if (mine !== request.current) return;
      if (result.codes.length === 1) onSelect({ code: result.codes[0], file, links: result.links });
      else setResult(result);
    } catch (error) {
      if (mine === request.current)
        setErrorKey(error instanceof DocumentIssue && error.issue === "too_complex" ? "lookup.tooComplex" : "lookup.unreadable");
    } finally {
      if (mine === request.current) setBusy(false);
    }
  }

  return <>
    <PdfDrop lookup file={file} busy={busy} onFile={f => void inspect(f)} />
    {errorKey && <p className="vr-err" role="alert">{t(errorKey)}</p>}
    {file && result && (result.codes.length
      ? <section className="vr-card">
          <h2>{t("lookup.choose")}</h2>
          <div className="vr-row">{result.codes.map(code => <button key={code} className="vr-btn ghost" onClick={() => onSelect({ code, file, links: result.links })}>{code}</button>)}</div>
        </section>
      : <UnknownPdf links={result.links} unavailable={result.lookupUnavailable} />)}
  </>;
}
