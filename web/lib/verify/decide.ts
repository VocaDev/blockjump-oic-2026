// T2 (Tringa): decideVerdict (plan §3 "Verdict rules", first match wins).
// Pure: it only reads Facts. All chain reading happens in gatherFacts (verify.ts).
import type { AdvancedVersion, Facts, Note, RecordSource, SignatureFact, TarFacts, Verdict, VerifyOutcome, VersionFacts } from "./types";
import { hasExpired, validExpiry } from "@/lib/certs/dates";
import { isNui, isVerified, readAccreditation, verificationStatus } from "@/lib/issuers/details";

const iso = (t: number | null | undefined) => (t == null ? "" : new Date(t * 1000).toISOString());
const str = (v: unknown) => (typeof v === "string" ? v : undefined);

/** English text of a note: what goes into VerifyResult.reasons (bulk rows, CSV export, logs). */
export function noteText(n: Note): string {
  const p = n.params ?? {};
  switch (n.key) {
    case "not_registered": return "not registered: no record for this code";
    case "chain_empty": return "not registered: the chain has no version of this record";
    case "record_mismatch": return `record does not match the chain (${p.what ?? "certificate"} version ${p.n ?? "?"})`;
    case "record_incomplete": return `record does not match the chain: the chain has ${p.chain} versions, the record shows ${p.record}`;
    case "record_unreadable": return `record does not match the chain: version ${p.n} is not readable`;
    case "wrong_code": return `record does not match the chain: it belongs to ${p.other}, not to this code`;
    case "wrong_issuer": return "record does not match the chain: the certificate names another issuer record";
    case "wrong_owner": return "record does not match the chain: the certificate was not written by the issuer's registry";
    case "pdf_no_match": return "file does not match the record";
    case "expired": return `Last valid day: ${p.date} (UTC)`;
    case "revoked": return `revoked on ${p.at}${p.reason ? `: ${p.reason}` : ""}`;
    case "not_accredited_on_day": return p.status === "suspended" ? `School was suspended when this was recorded (${p.at})` : `School was not verified when this was recorded (${p.at})`;
    case "no_issuer_on_day": return `School was not verified when this was recorded (${p.at})`;
    case "changed": return `changed on ${p.at}${p.reason ? `: ${p.reason}` : ""}; earlier version readable`;
    case "pdf_older": return "the file matches an earlier version, not the latest";
    case "issuer_today": return `issuer today: ${p.status} since ${p.since}`;
    case "checked_record": return "checked: the record (QR or code)";
    case "checked_pdf": return "checked: the record and the file";
    case "sig_invalid": return `signature does not match the school's key (version ${p.n ?? "?"})`;
    case "sig_missing": return `not signed by the school, although it had published a key or signed an earlier version (version ${p.n ?? "?"})`;
  }
}

function advancedVersions(t: TarFacts | null): AdvancedVersion[] {
  return (t?.versions ?? []).map((v) => ({
    n: v.n,
    blockNumber: v.blockNumber,
    blockTime: v.blockTime,
    sha256: v.sha256,
    chainChecksum: v.chainChecksum,
    chainOk: v.chainOk,
    status: str(v.data?.status),
    reason: str(v.data?.reason) || undefined,
  }));
}

/** First version whose bytes fail the chain check, or a structural problem with the TAR's versions. */
function tarProblem(t: TarFacts, what: "certificate" | "issuer"): Note | null {
  if (t.versions.length < t.total) return { key: "record_incomplete", params: { chain: t.total, record: t.versions.length } };
  // versions must be exactly 1..total, in order
  for (let i = 0; i < t.versions.length; i++) {
    const v = t.versions[i];
    if (v.n !== i + 1 || v.n > t.total) return { key: "record_mismatch", params: { what, n: v.n } };
    if (!v.chainOk) return { key: "record_mismatch", params: { what, n: v.n } };
    if (!v.data) return { key: "record_unreadable", params: { n: v.n } };
  }
  return null;
}

/** Issuer version in force at block `b`: the last one recorded at or before it. */
function issuerAt(issuer: TarFacts, b: number): VersionFacts | undefined {
  return issuer.versions.filter((v) => v.blockNumber <= b).at(-1);
}

// Public accounts of the local Registry and the team's funded Shadownet demo wallet.
const registrySigners: Record<number, string> = {
  31337: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
  127823: "0xde9b246e61f417510bb05a3f2d5c9013645fd4c8",
};

export function decideVerdict(f: Facts, source: { rpc: string; mockChain: boolean; recordSource: RecordSource } = { rpc: "", mockChain: false, recordSource: "api" }): VerifyOutcome {
  const notes: Note[] = [];
  const cert = f.cert;
  const issuer = f.issuer;
  const latest = cert?.versions.at(-1);
  const first = cert?.versions[0];
  const latestData = latest?.data ?? {};
  const expiresOn = str(latestData.expiresOn);
  const firstData = first?.data ?? {};

  const issuerLatest = issuer?.versions.at(-1);
  const onDay = issuer && first ? issuerAt(issuer, first.blockNumber) : undefined;
  const issuerName = str(issuerLatest?.data?.name) ?? issuer?.name;
  const statusOnDay = str(onDay?.data?.status);
  const statusToday = str(issuerLatest?.data?.status);

  // PDF: which versions does the file match?
  let pdf: VerifyOutcome["pdf"] = "not_given";
  if (f.pdfSha256 !== undefined && cert) {
    const hit = cert.versions.filter((v) => str(v.data?.pdfSha256)?.toLowerCase() === f.pdfSha256);
    pdf = hit.length === 0 ? "no_match" : hit.some((v) => v === latest) ? "match_latest" : "match_older";
  }

  const badSig = cert?.versions.find((v) => v.sig?.state === "invalid" || v.sig?.state === "missing");
  const sigOf = (badSig ?? latest)?.sig;
  const signature: SignatureFact | undefined = cert && latest ? {
    state: sigOf?.state === "valid" ? "valid" : sigOf && sigOf.state !== "unsigned" ? "invalid" : "unsigned",
    ...(sigOf?.keyVersion !== undefined ? { keyVersion: sigOf.keyVersion } : {}),
    ...(sigOf?.custody ? { custody: sigOf.custody } : {}),
    ...(sigOf?.fingerprint ? { fingerprint: sigOf.fingerprint } : {}),
    ...(sigOf?.publishedIn !== undefined ? { issuerVersion: sigOf.publishedIn } : {}),
    ...(new Set(cert.versions.map((v) => v.sig?.fingerprint).filter(Boolean)).size > 1 ? { keyChanged: true } : {}),
  } : undefined;

  let verdict: Verdict;
  // 1. forged
  const forged = ((): Note | null => {
    if (!f.found || !cert) return { key: "not_registered" };
    if (cert.total === 0 || cert.versions.length === 0) return { key: "chain_empty" };
    const p = tarProblem(cert, "certificate");
    if (p) return p;
    for (const v of cert.versions) {
      const d = v.data!;
      if (!validExpiry(d.expiresOn, d.issuedOn)) return { key: "record_unreadable", params: { n: v.n } };
      if (d.type !== "UraCertificate" || d.code !== f.code) return { key: "wrong_code", params: { other: String(d.code ?? "?") } };
      if (!issuer || d.issuerTar !== issuer.tarId) return { key: "wrong_issuer" };
    }
    if (issuer) {
      const ip = tarProblem(issuer, "issuer");
      if (ip) return ip;
      const signer = registrySigners[f.chainId];
      if (cert.owner.toLowerCase() !== signer || issuer.owner.toLowerCase() !== signer) return { key: "wrong_owner" };
      if (issuer.versions.some(v => v.data?.type !== "UraIssuer" || v.data.issuerId !== firstData.issuerId)) return { key: "wrong_issuer" };
    }
    // School signature: a bad or missing one (once the school has a published key) means the school did not
    // authorise this version. No signature and no key yet = a record from before school keys: no change.
    if (badSig) return { key: badSig.sig!.state === "missing" ? "sig_missing" : "sig_invalid", params: { n: badSig.n } };
    if (pdf === "no_match") return { key: "pdf_no_match" };
    return null;
  })();

  if (forged) {
    verdict = "forged";
    notes.push(forged);
  } else if (str(latestData.status) === "revoked") {
    // 2. revoked
    verdict = "revoked";
    notes.push({ key: "revoked", params: { at: iso(latest!.blockTime), reason: str(latestData.reason) ?? "" } });
  } else if (!isVerified(statusOnDay)) {
    // 3. School was unverified at the recorded block.
    verdict = "not_accredited_on_day";
    const name = issuerName ?? "the issuer";
    if (!onDay || !statusOnDay) notes.push({ key: "no_issuer_on_day", params: { issuer: name, at: iso(first!.blockTime) } });
    else notes.push({ key: "not_accredited_on_day", params: { issuer: name, status: statusOnDay, at: iso(first!.blockTime) } });
  } else if (expiresOn && hasExpired(expiresOn)) {
    verdict = "expired";
    notes.push({ key: "expired", params: { date: expiresOn } });
  } else if (latest!.n > 1 || pdf === "match_older") {
    // 4. changed
    verdict = "changed";
    if (latest!.n > 1) notes.push({ key: "changed", params: { at: iso(latest!.blockTime), reason: str(latestData.reason) ?? "" } });
    if (pdf === "match_older") notes.push({ key: "pdf_older" });
  } else {
    verdict = "valid";
  }

  // "issuer today" line whenever today differs from the day (plan §3, rule 5; useful on every verdict but forged)
  let issuerTodaySince: number | undefined;
  if (verdict !== "forged" && issuer && issuerLatest && statusToday && verificationStatus(statusToday) !== verificationStatus(statusOnDay ?? "")) {
    // when did today's status start? the first version of the final run with that status
    let start = issuerLatest;
    for (let i = issuer.versions.length - 1; i >= 0 && verificationStatus(str(issuer.versions[i].data?.status) ?? "") === verificationStatus(statusToday); i--) start = issuer.versions[i];
    issuerTodaySince = start.blockTime ?? undefined;
    notes.push({ key: "issuer_today", params: { status: statusToday, since: iso(start.blockTime) } });
  }

  notes.push({ key: pdf === "not_given" ? "checked_record" : "checked_pdf" });

  const explorerUrl =
    f.explorerBase && cert ? `${f.explorerBase.replace(/\/+$/, "")}/address/${cert.contract}` : undefined;
  const issuerData = !forged || forged.key === "pdf_no_match" ? issuerLatest?.data : undefined;
  const issuerNui = issuerData?.nui;
  const issuerAccreditation = readAccreditation(issuerData?.accreditation);

  return {
    verdict,
    reasons: notes.map(noteText),
    notes,
    code: f.code,
    programme: str(latestData.programme) ?? str(firstData.programme),
    issuedOn: str(latestData.issuedOn) ?? str(firstData.issuedOn),
    // shown for a file-only mismatch too (the record itself is intact); a record that failed the check shows none
    ...(expiresOn && (!forged || forged.key === "pdf_no_match") ? { expiresOn } : {}),
    recordedAt: first?.blockTime != null ? iso(first.blockTime) : undefined,
    issuerName,
    ...(isNui(issuerNui) ? { issuerNui } : {}),
    ...(issuerAccreditation ? { issuerAccreditation } : {}),
    issuerStatusOnDay: statusOnDay,
    issuerStatusToday: statusToday,
    issuerTodaySince,
    ...(signature ? { signature } : {}),
    pdf,
    versions: (cert?.versions ?? []).map((v) => ({
      n: v.n,
      status: str(v.data?.status) ?? "unknown",
      ...(str(v.data?.reason) ? { reason: str(v.data?.reason) } : {}),
      recordedAt: iso(v.blockTime),
      chainOk: v.chainOk,
    })),
    chain: {
      chainId: f.chainId,
      certContract: cert?.contract ?? "",
      ...(explorerUrl ? { explorerUrl } : {}),
      viaProxy: f.viaProxy,
    },
    advanced: {
      certTarId: cert?.tarId,
      issuerTarId: issuer?.tarId,
      ownerAddress: cert?.owner || undefined,
      rpc: source.rpc,
      mockChain: source.mockChain,
      recordSource: source.recordSource,
      certVersions: advancedVersions(cert),
      issuerVersions: advancedVersions(issuer),
    },
  };
}
