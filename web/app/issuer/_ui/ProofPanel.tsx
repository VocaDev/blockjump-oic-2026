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
  const body = parse(v.raw);
  const status = String(body.status ?? "");
  const reason = String(body.reason ?? "");
  return (
    <li className={status === "revoked" ? "revoked" : ""}>
      <span className="u-chain-dot" aria-hidden />
      <div className="u-chain-card">
        <header>
          <b>v{v.n}</b>
          {status && <span className={`u-badge ${status === "revoked" ? "red" : "green"}`}>{status === "revoked" ? "revokuar" : status === "active" ? "aktive" : status}</span>}
          <span className="u-spacer" />
          <span className="u-muted u-mono">blloku #{v.blockNumber}</span>
        </header>
        {reason && <div className="u-muted" style={{ marginBottom: 4 }}>Arsyeja: {reason}</div>}
        <div className="u-hash">
          <span className="u-muted" style={{ flexShrink: 0 }}>SHA-256</span>
          <span className="u-mono" title={hash}>{hash ? short(hash, 14, 8) : "…"}</span>
          {hash && <CopyButton text={hash} label="Kopjo" />}
        </div>
        <details>
          <summary>Shiko bajtët e TAR-it ({v.raw.length} B)</summary>
          <pre>{JSON.stringify(body, null, 2)}</pre>
        </details>
      </div>
    </li>
  );
}

export function ProofPanel({ code }: { code: string | null }) {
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
        <p className="u-eyebrow"><Blocks size={14} aria-hidden /> Prova në blockchain</p>
        <h2 id="proof-title">{code ?? "Zgjidhni një certifikatë"}</h2>
        {rec && <span className="u-mono">{rec.issuer.name}</span>}
      </div>
      <div className="u-proof-body">
        {!code && <p className="u-muted" style={{ margin: 0 }}>Klikoni një rresht në listë për të parë regjistrimin e tij publik në Registry.</p>}
        {code && !rec && !err && <Skeleton rows={6} />}
        {err && <div className="u-alert err" role="alert" style={{ marginBottom: 0 }}>Regjistrimi publik nuk u lexua: {err}</div>}
        {rec && (
          <>
            <dl className="u-kv">
              <dt>Zinxhiri</dt><dd className="u-mono">chainId {rec.chainId}</dd>
              <dt>TAR i certifikatës</dt>
              <dd><span className="u-mono" title={rec.cert.tarId}>{short(tarAddr(rec.cert.tarId))}</span><CopyButton text={rec.cert.tarId} label="Kopjo" /></dd>
              <dt>TAR i institucionit</dt>
              <dd><span className="u-mono" title={rec.issuer.tarId}>{short(tarAddr(rec.issuer.tarId))}</span><CopyButton text={rec.issuer.tarId} label="Kopjo" /></dd>
              <dt>Versionet</dt><dd>{rec.cert.versions.length} (certifikata) · {rec.issuer.versions.length} (institucioni)</dd>
            </dl>
            <ol className="u-chain" aria-label="Versionet e certifikatës, më i riu në krye">
              {versions.map((v) => <Version key={v.n} v={v} hash={hashes[v.n]} />)}
            </ol>
            <div className="u-row" style={{ marginTop: 14, gap: 8 }}>
              <a className="u-btn ghost small" href={`/v/${encodeURIComponent(rec.code)}`}><ShieldCheck size={15} aria-hidden /> Verifiko në zinxhir</a>
              {explorer && (
                <a className="u-btn ghost small" href={`${explorer}/address/${tarAddr(rec.cert.tarId)}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={15} aria-hidden /> Eksploruesi
                </a>
              )}
            </div>
            <p className="u-proof-note">
              <Info size={14} aria-hidden />
              <span>
                Të dhënat vijnë nga <span className="u-mono">/api/public/records</span>. SHA-256 llogaritet këtu nga bajtët e marrë; kontrolli kundrejt zinxhirit bëhet te faqja e verifikimit.
                {MOCK && <> <b>Modaliteti demo:</b> TAR id-të dhe numrat e blloqeve janë sintetike, jo nga një zinxhir i vërtetë.</>}
              </span>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
