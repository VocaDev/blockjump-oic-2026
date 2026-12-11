"use client";
// T5 (Tringa): runs the check in the browser and shows the result.
// Record from the API (or the static index / an evidence file), bytes re-hashed here, chain read here.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api/client";
import type { PublicRecord } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { browserChain, mockChainFromRecord } from "@/lib/verify/chain";
import { sha256Hex } from "@/lib/verify/hash";
import { mockOutcome } from "@/lib/verify/mock";
import { RECORD_SOURCE, recordFetcher } from "@/lib/verify/source";
import type { RecordSource, VerifyResponse } from "@/lib/verify/types";
import { verifyCertificate } from "@/lib/verify/verify";
import { AdvancedPanel } from "./Advanced";
import { PdfDrop, type DroppedFile } from "./PdfDrop";
import { ErrorCard, FactsCard, VerdictCard, VersionsCard } from "./VerdictCard";
import "./verdict.css";

/** NEXT_PUBLIC_API_MOCK=1: no chain is running, so a pretend chain is used and the page says so. */
const API_MOCK = process.env.NEXT_PUBLIC_API_MOCK === "1";

async function check(code: string, pdf: Uint8Array | undefined, bundle: PublicRecord | undefined): Promise<VerifyResponse> {
  const sample = code.startsWith("MOCK-") ? mockOutcome(code, pdf ? await sha256Hex(pdf) : undefined) : null;
  if (sample) return { ok: true, result: sample };
  const source: RecordSource = bundle ? "bundle" : RECORD_SOURCE;
  const fetchRecord = bundle ? async () => bundle : recordFetcher(source);
  return verifyCertificate(code, {
    fetchRecord,
    chainFor: async (rec) => (API_MOCK ? mockChainFromRecord(rec) : browserChain(rec)),
    pdf,
    recordSource: source,
  });
}

export function VerifyView({ code, bundle, showAnother = true }: { code: string; bundle?: PublicRecord; showAnother?: boolean }) {
  const { t } = useI18n();
  const [res, setRes] = useState<VerifyResponse | null>(null);
  const [busy, setBusy] = useState(true);
  const [file, setFile] = useState<DroppedFile | null>(null);
  const run = useRef(0);

  const go = useCallback(
    async (f: DroppedFile | null) => {
      const mine = ++run.current;
      setBusy(true);
      const r = await check(code, f?.bytes, bundle).catch(
        (e): VerifyResponse => ({ ok: false, error: "chain_unreachable", message: String(e), code }),
      );
      if (mine === run.current) {
        setRes(r);
        setBusy(false);
      }
    },
    [code, bundle],
  );

  useEffect(() => {
    void go(file);
    // re-run when the code or the file changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go, file]);

  const sample = code.startsWith("MOCK-") && res?.ok && res.result.advanced.recordSource === "mock";
  const bundleUrl =
    res?.ok && !sample && !bundle && RECORD_SOURCE === "api" && res.result.verdict !== "forged" ? api.bundleUrl(code) : undefined;

  return (
    <div>
      {sample && res?.ok && (
        <div className="vr-banner" role="note">{t("verify.demoSample", { verdict: t(`verdict.${res.result.verdict}`) })}</div>
      )}
      {!sample && res?.ok && res.result.advanced.mockChain && <div className="vr-banner" role="note">{t("verify.mockChain")}</div>}
      {!sample && res?.ok && res.result.advanced.recordSource === "static" && <div className="vr-banner info">{t("verify.staticSource")}</div>}
      {bundle && res?.ok && <div className="vr-banner info">{t("verify.bundleSource")}</div>}

      {busy && !res && (
        <section className="vr-card" aria-busy="true">
          <p style={{ margin: 0, fontWeight: 600 }}>
            <span className="vr-spin" aria-hidden />
            {t("verify.checking")}
          </p>
          <ul className="vr-steps">
            <li>{t("verify.step.record")}</li>
            <li>{t("verify.step.hash")}</li>
            <li>{t("verify.step.chain")}</li>
          </ul>
        </section>
      )}

      {res && !res.ok && <ErrorCard e={res} onRetry={() => void go(file)} />}

      {res?.ok && (
        <>
          <VerdictCard r={res.result} />
          <FactsCard r={res.result} />
          <PdfDrop file={file} onFile={setFile} pdfResult={res.result.pdf} busy={busy} />
          <VersionsCard r={res.result} />
          <AdvancedPanel r={res.result} bundleUrl={bundleUrl} />
        </>
      )}

      {res && showAnother && (
        <div className="vr-row" style={{ marginTop: 6 }}>
          <Link className="vr-link" href="/v">
            ← {t("verify.another")}
          </Link>
        </div>
      )}
    </div>
  );
}
