"use client";
// "Blockchain proof" panel. Shows ONLY what GET /api/public/records/:code returns (the same public record the
// verify page re-hashes). Nothing here is invented: no fake hashes, blocks or confirmations. The SHA-256 below is
// computed in this browser from the exact bytes the API returned; it is a fingerprint for people, not the on-chain
// checksum check (that is the verify page's job, /v/:code, which reads getChecksum() from the chain).
import { useEffect, useState } from "react";
import { Blocks, ExternalLink, Info, ShieldCheck } from "lucide-react";
import { api, MOCK } from "@/lib/api/client";
import type { PublicRecord, VersionBytes } from "@/lib/api/types";
import { errorText } from "./hooks";
import { CopyButton, Skeleton } from "./components";
import { useLang } from "./lang";

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function parse(raw: string): Record<string, unknown> {
  try { return JSON.parse(raw) as Record<string, unknown>; } catch { return {}; }
}

const short = (s: string, head = 10, tail = 6) => (s.length > head + tail + 1 ? `${s.slice(0, head)}…${s.slice(-tail)}` : s);
const tarAddr = (tarId: string) => tarId.split(":").pop() ?? tarId;

function Version({ v, hash }: { v: VersionBytes; hash?: string }) {
  const { L } = useLang();
  const body = parse(v.raw);
  const status = String(body.status ?? "");
  const reason = String(body.reason ?? "");
  return (
    <li className={status === "revoked" ? "revoked" : ""}>
      <span className="u-chain-dot">v{v.n}</span>
      <div className="u-chain-card">
        <header>
          {status && <span className={`u-badge ${status === "revoked" ? "red" : "green"}`}>{status === "revoked" ? L("revokuar", "revoked") : status === "active" ? L("aktive", "active") : status}</span>}
          <span className="u-spacer" />
          <span className="u-muted u-mono">{L("blloku", "block")} #{v.blockNumber}</span>
        </header>
        {reason && <div className="u-muted" style={{ marginBottom: 4 }}>{L("Arsyeja", "Reason")}: {reason}</div>}
        <div className="u-hash">
          <span className="u-muted" style={{ flexShrink: 0 }}>SHA-256</span>
          <span className="u-mono" title={hash}>{hash ? short(hash, 14, 8) : "…"}</span>
          {hash && <CopyButton text={hash} label={L("Kopjo", "Copy")} />}
        </div>
        <details>
          <summary>{L("Shiko bajtët e TAR-it", "View the TAR bytes")} ({v.raw.length} B)</summary>
          <pre>{JSON.stringify(body, null, 2)}</pre>
        </details>
      </div>
    </li>
  );
}

export function ProofPanel({ code }: { code: string | null }) {
  const { L } = useLang();
  const [rec, setRec] = useState<PublicRecord | null>(null);
  const [hashes, setHashes] = useState<Record<number, string>>({});
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!code) return;
    let live = true;
    setRec(null); setErr(""); setHashes({});
    api.publicRecord(code).then(
      async (r) => {
        if (!live) return;
        setRec(r);
        const entries = await Promise.all(r.cert.versions.map(async (v) => [v.n, await sha256Hex(v.raw)] as const));
        if (live) setHashes(Object.fromEntries(entries));
      },
      (e) => live && setErr(errorText(e)),
    );
    return () => { live = false; };
  }, [code]);

  const versions = rec ? [...rec.cert.versions].sort((a, b) => b.n - a.n) : [];
  const explorer = rec?.explorerBase?.replace(/\/$/, "");

  return (
    <section className="u-proof" aria-labelledby="proof-title" aria-live="polite">
      <div className="u-proof-head">
        <p className="u-eyebrow"><Blocks size={14} aria-hidden /> {L("Prova në blockchain", "Blockchain proof")}</p>
        <h2 id="proof-title">{code ?? L("Zgjidhni një certifikatë", "Pick a certificate")}</h2>
        {rec && <span className="u-mono">{rec.issuer.name}</span>}
      </div>
      <div className="u-proof-body">
        {!code && <p className="u-muted" style={{ margin: 0 }}>{L("Klikoni një rresht në listë për të parë regjistrimin e tij publik në Registry.", "Click a row in the list to see its public record in the Registry.")}</p>}
        {code && !rec && !err && <Skeleton rows={6} />}
        {err && <div className="u-alert err" role="alert" style={{ marginBottom: 0 }}>{L("Regjistrimi publik nuk u lexua", "Could not read the public record")}: {err}</div>}
        {rec && (
          <>
            <p style={{ margin: "0 0 12px" }}>
              {L(`Regjistrimi publik ka ${rec.cert.versions.length} version(e). Kushdo mund ta verifikojë me kodin.`, `The public record has ${rec.cert.versions.length} version${rec.cert.versions.length === 1 ? "" : "s"}. Anyone can verify it with the code.`)}
            </p>
            <div className="u-row" style={{ marginBottom: 12, gap: 8 }}>
              <a className="u-btn ghost small" href={`/v/${encodeURIComponent(rec.code)}`}><ShieldCheck size={15} aria-hidden /> {L("Verifiko në zinxhir", "Verify on chain")}</a>
            </div>
            <details className="u-adv-fold">
              <summary>{L("Të avancuara (për auditorët)", "Advanced (for auditors)")}</summary>
            <dl className="u-kv">
              <dt>{L("Zinxhiri", "Chain")}</dt><dd className="u-mono">chainId {rec.chainId}</dd>
              <dt>{L("TAR i certifikatës", "Certificate TAR")}</dt>
              <dd><span className="u-mono" title={rec.cert.tarId}>{short(tarAddr(rec.cert.tarId))}</span><CopyButton text={rec.cert.tarId} /></dd>
              <dt>{L("TAR i institucionit", "Issuer TAR")}</dt>
              <dd><span className="u-mono" title={rec.issuer.tarId}>{short(tarAddr(rec.issuer.tarId))}</span><CopyButton text={rec.issuer.tarId} /></dd>
              <dt>{L("Versionet", "Versions")}</dt><dd>{rec.cert.versions.length} ({L("certifikata", "certificate")}) · {rec.issuer.versions.length} ({L("institucioni", "issuer")})</dd>
            </dl>
            <ol className="u-chain" aria-label={L("Versionet e certifikatës, më i riu në krye", "Certificate versions, newest first")}>
              {versions.map((v) => <Version key={v.n} v={v} hash={hashes[v.n]} />)}
            </ol>
            <div className="u-row" style={{ marginTop: 14, gap: 8 }}>
              {explorer && (
                <a className="u-btn ghost small" href={`${explorer}/address/${tarAddr(rec.cert.tarId)}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={15} aria-hidden /> {L("Eksploruesi", "Explorer")}
                </a>
              )}
            </div>
            <p className="u-proof-note">
              <Info size={14} aria-hidden />
              <span>
                {L("Të dhënat vijnë nga", "Data comes from")} <span className="u-mono">/api/public/records</span>. {L("SHA-256 llogaritet këtu nga bajtët e marrë; kontrolli kundrejt zinxhirit bëhet te faqja e verifikimit.", "The SHA-256 is computed here from the bytes received; the check against the chain happens on the verify page.")}
                {MOCK && <> <b>{L("Modaliteti demo:", "Demo mode:")}</b> {L("TAR id-të dhe numrat e blloqeve janë sintetike, jo nga një zinxhir i vërtetë.", "TAR ids and block numbers are synthetic, not from a real chain.")}</>}
              </span>
            </p>
            </details>
          </>
        )}
      </div>
    </section>
  );
}
