"use client";
// T5 (Tringa): runs the check in the browser and shows the result.
// Record from the API (or the static index / an evidence file), bytes re-hashed here, chain read here.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Blocks, Database, Fingerprint, Info, ScanLine, TriangleAlert } from "lucide-react";
import { api } from "@/lib/api/client";
import { safeMessage } from "@/lib/chain/safe-message";
import type { PublicRecord } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { browserChain, mockChainFromRecord } from "@/lib/verify/chain";
import { sha256Hex } from "@/lib/verify/hash";
import { mockOutcome, SAMPLES_ENABLED } from "@/lib/verify/mock";
import { pdfCandidates, RECORD_SOURCE, recordFetcher } from "@/lib/verify/source";
import type { RecordSource, VerifyResponse } from "@/lib/verify/types";
import { verifyCertificate } from "@/lib/verify/verify";
import { AdvancedPanel } from "./Advanced";
import { NameCheck, type NameState } from "./NameCheck";
import { PdfDrop, type DroppedFile } from "./PdfDrop";
import { ErrorCard, FactsCard, ProofStrip, SchoolNotice, VerdictCard, VersionsCard } from "./VerdictCard";
import { Diploma, type DiplomaTone } from "@/app/issuer/_ui/Diploma";
import { TONE, isRed, isTrusted, isUnknown, verdictKey, type Tone } from "./labels";
import { FourFacts } from "./FourFacts";
import { AddToLinkedIn } from "./AddToLinkedIn";
import { NextStep } from "./NextStep";
import { issuerIdOf } from "@/lib/verify/next-step";
import { TryToFake, type FakeSource } from "./TryToFake";
import "./verdict.css";

const DIP_TONE: Record<Tone, DiplomaTone> = { green: "ok", amber: "warn", red: "bad", grey: "pending" };

/** NEXT_PUBLIC_API_MOCK=1: no chain is running, so a pretend chain is used and the page says so. */
const API_MOCK = process.env.NEXT_PUBLIC_API_MOCK === "1";

type CheckResult = VerifyResponse | { ok: false; error: "absent"; code: string };

/** `seen.record` receives the record the check read (untrusted until verified), for the "try to fake it" demo. */
async function check(code: string, pdf: Uint8Array | undefined, bundle: PublicRecord | undefined, distinguishAbsent: boolean, seen: { record?: PublicRecord } = {}): Promise<CheckResult> {
  const nameInput = RECORD_SOURCE === "api" && !bundle;
  const sample = SAMPLES_ENABLED && code.startsWith("MOCK-") ? mockOutcome(code, pdf ? await sha256Hex(pdf) : undefined) : null;
  if (sample) return { ok: true, result: sample };
  const source: RecordSource = bundle ? "bundle" : RECORD_SOURCE;
  let fetchRecord = bundle ? async () => bundle : recordFetcher(source);
  if (distinguishAbsent) {
    try {
      const record = await fetchRecord(code);
      if (!record) return { ok: false, error: "absent", code };
      fetchRecord = async () => record;
    } catch (e) {
      return { ok: false, error: "record_unavailable", code, message: safeMessage(e, "The record service did not answer") };
    }
  }
  const read = fetchRecord;
  fetchRecord = async (c) => { const r = await read(c); if (r) seen.record = r; return r; };
  return verifyCertificate(code, {
    fetchRecord,
    chainFor: async (rec) => (API_MOCK ? mockChainFromRecord(rec) : browserChain(rec)),
    pdf,
    recordSource: source,
  });
}

export function VerifyView({ code, bundle, initialFile, absent, showAnother = true }: {
  code: string; bundle?: PublicRecord; initialFile?: DroppedFile; absent?: ReactNode; showAnother?: boolean;
}) {
  const { t, day } = useI18n();
  const [res, setRes] = useState<CheckResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [file, setFile] = useState<DroppedFile | null>(initialFile ?? null);
  const [nameState, setNameState] = useState<NameState>("unchecked");
  const [nameText, setNameText] = useState("");
  const [fileOther, setFileOther] = useState(false);
  const [rec, setRec] = useState<PublicRecord | null>(null);
  const distinguishAbsent = !!initialFile;
  const run = useRef(0);

  const go = useCallback(
    async (f: DroppedFile | null) => {
      const mine = ++run.current;
      setBusy(true);
      setRes(null);
      const seen: { record?: PublicRecord } = {};
      const r = await check(code, f?.bytes, bundle, distinguishAbsent, seen).catch(
        (e): VerifyResponse => ({ ok: false, error: "chain_unreachable", message: safeMessage(e), code }),
      );
      // a file that differs: is it registered for ANOTHER certificate? (only a yes/no is shown, never whose)
      let other = false;
      if (r.ok && r.result.pdf === "no_match" && f) {
        try { other = (await pdfCandidates(await sha256Hex(f.bytes))).some((c) => c !== code); } catch { /* no hint, the verdict stands */ }
      }
      if (mine === run.current) {
        setFileOther(other);
        setRec(seen.record ?? null);
        setRes(r);
        setBusy(false);
      }
    },
    [code, bundle, distinguishAbsent],
  );

  useEffect(() => {
    void go(file);
    // re-run when the code or the file changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go, file]);

  const nameInput = RECORD_SOURCE === "api" && !bundle;
  const sample = SAMPLES_ENABLED && code.startsWith("MOCK-") && res?.ok && res.result.advanced.recordSource === "mock";
  const bundleUrl =
    res?.ok && !sample && !bundle && RECORD_SOURCE === "api" && res.result.verdict !== "forged" ? api.bundleUrl(code) : undefined;

  // "Try to fake it" source: only under a plain green result, from bytes the check just proved against the chain.
  const fakeSource = ((): FakeSource | null => {
    if (!res?.ok || sample || !rec || res.result.verdict !== "valid") return null;
    const latest = [...rec.cert.versions].sort((a, b) => a.n - b.n).at(-1);
    const onChain = res.result.advanced.certVersions.find((v) => v.n === latest?.n)?.chainChecksum;
    if (!latest || !onChain) return null;
    if (res.result.pdf === "not_given") return { mode: "record", raw: latest.raw, expected: onChain };
    if (res.result.pdf !== "match_latest" || !file) return null;
    try {
      const pdfSha = (JSON.parse(latest.raw) as { pdfSha256?: unknown }).pdfSha256;
      return typeof pdfSha === "string" ? { mode: "file", bytes: file.bytes, expected: pdfSha, programme: res.result.programme } : null;
    } catch { return null; }
  })();

  // a code nobody registered: one clear message and a way forward, no certificate card, QR or proof panel for a thing that does not exist
  const unknownRes = res?.ok && isUnknown(res.result);

  if (res && !res.ok && res.error === "absent") return <>{absent ?? t("lookup.unknown")}</>;

  return (
    <div>
      {sample && res?.ok && (
        <div className="vr-banner" role="note"><TriangleAlert size={16} aria-hidden /><span>{t("verify.demoSample", { verdict: t(`verdict.${res.result.verdict}`) })}</span></div>
      )}
      {!sample && res?.ok && res.result.advanced.mockChain && <div className="vr-banner" role="note"><TriangleAlert size={16} aria-hidden /><span>{t("verify.mockChain")}</span></div>}
      {!sample && res?.ok && res.result.advanced.recordSource === "static" && <div className="vr-banner info"><Info size={16} aria-hidden /><span>{t("verify.staticSource")}</span></div>}
      {bundle && res?.ok && <div className="vr-banner info"><Info size={16} aria-hidden /><span>{t("verify.bundleSource")}</span></div>}

      {busy && !res && (
        <>
          <section className="vr-card vr-loading" aria-busy="true">
            <h2>
              <span className="vr-spin" aria-hidden />
              {t("verify.checking")}
            </h2>
            <ul className="vr-steps">
              <li><span className="ic"><Database size={15} aria-hidden /></span>{t("verify.step.record")}</li>
              <li><span className="ic"><Fingerprint size={15} aria-hidden /></span>{t("verify.step.hash")}</li>
              <li><span className="ic"><Blocks size={15} aria-hidden /></span>{t("verify.step.chain")}</li>
            </ul>
          </section>
          <section className="vr-card" aria-hidden>
            <div className="vr-skel" style={{ width: "40%", marginBottom: 14 }} />
            <div className="vr-skel" style={{ width: "85%", marginBottom: 10 }} />
            <div className="vr-skel" style={{ width: "70%", marginBottom: 10 }} />
            <div className="vr-skel" style={{ width: "55%" }} />
          </section>
        </>
      )}

      {res && !res.ok && <ErrorCard e={res} onRetry={() => void go(file)} />}

      {res?.ok && (
        <>
          <VerdictCard r={res.result} fileOther={fileOther} />
          {unknownRes && (
            <section className="vr-card" aria-label={t("unknown.again.title")}>
              <h2><ScanLine size={18} aria-hidden /> {t("unknown.again.title")}</h2>
              <p className="vr-hint" style={{ marginTop: 0 }}>{t("unknown.again.body")}</p>
              <div className="vr-row" style={{ marginTop: 14 }}><Link className="vr-btn" href="/v"><ScanLine size={16} aria-hidden /> {t("unknown.again.btn")}</Link></div>
            </section>
          )}
          {!sample && res.result.verdict === "valid" && (
            <div className="vr-row" style={{ marginBottom: 16 }}><AddToLinkedIn r={res.result} /></div>
          )}
          {!sample && res.result.verdict !== "valid" && <NextStep code={res.result.code} issuerId={issuerIdOf(rec)} unknown={isUnknown(res.result)} />}
          {fakeSource && <TryToFake key={`${res.result.code}-${fakeSource.mode}`} source={fakeSource} />}
          {!unknownRes && <div className="vr-layout">
            <div className="vr-col">
              <Diploma
                issuerName={res.result.issuerName ?? "—"}
                holderName={null}
                programme={res.result.programme}
                issuedOn={res.result.issuedOn ? day(res.result.issuedOn) : undefined}
                code={res.result.code}
                verifyUrl={typeof window !== "undefined" ? `${window.location.origin}/v/${res.result.code}` : undefined}
                version={res.result.versions.length || undefined}
                tone={DIP_TONE[TONE[res.result.verdict]]}
                statusLabel={t(`verdict.${verdictKey(res.result, fileOther)}`)}
                stamp={res.result.verdict === "revoked" || res.result.verdict === "forged" ? t(`verdict.${verdictKey(res.result, fileOther)}`) : undefined}
              />
              <PdfDrop file={file} onFile={setFile} pdfResult={res.result.pdf} busy={busy} other={fileOther} neutral={!isTrusted(res.result)} noGreen={isRed(res.result)} />
              {!sample && nameInput && res.result.versions.length > 0 && isTrusted(res.result) && <NameCheck code={res.result.code} name={nameText} onName={setNameText} state={nameState} onState={setNameState} noGreen={isRed(res.result)} />}
            </div>
            <div className="vr-col">
              <ProofStrip r={res.result} />
              <SchoolNotice r={res.result} />
              {res.result.versions.length > 0 && <FourFacts r={res.result} name={nameState} nameInput={nameInput} fileOther={fileOther} />}
              <FactsCard r={res.result} issuerId={issuerIdOf(rec)} />
              <VersionsCard r={res.result} />
            </div>
          </div>}
          {!unknownRes && <AdvancedPanel r={res.result} bundleUrl={bundleUrl} />}
        </>
      )}

      {res && showAnother && !unknownRes && (
        <div className="vr-row" style={{ marginTop: 6 }}>
          <Link className="vr-link" href="/v">
            <ArrowLeft size={16} aria-hidden /> {t("verify.another")}
          </Link>
        </div>
      )}
    </div>
  );
}
