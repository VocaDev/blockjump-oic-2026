"use client";
// T6 (Tringa): per-row bulk results (also used for a saved check).
import Link from "next/link";
import { Check, ExternalLink, X } from "lucide-react";
import type { BulkRow } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { isCertCode } from "@/lib/verify/code";
import { TONE, isRed, noteLine } from "@/components/verdict/labels";

export function VerdictBadge({ v }: { v: BulkRow["verdict"] }) {
  const { t } = useI18n();
  const tone = v === "unregistered" || v === "no_reference" ? "grey" : TONE[v];
  return <span className={`vr-badge ${tone}`}>{t(`verdict.${v}`)}</span>;
}

/** unregistered / no_reference have no verdict tone; everything else uses the verdict engine's. */
export const rowIsRed = (v: BulkRow["verdict"]): boolean => v in TONE && isRed({ verdict: v as keyof typeof TONE as never });

export function summary(rows: BulkRow[]) {
  const valid = rows.filter((r) => r.verdict === "valid" && r.nameMatch !== false).length;
  return { n: rows.length, valid, problems: rows.length - valid };
}

/** Fixed English reasons older saved checks and input problems carry, mapped to translations. */
const FIXED_REASON: Record<string, string> = {
  "No Diplomark record for this code": "note.not_registered",
  "Invalid Diplomark code": "emp.reason.invalid_code",
  "Missing Diplomark code": "emp.reason.missing_code",
  // saved checks from before the rename
  "No Ura record for this code": "note.not_registered",
  "Invalid Ura code": "emp.reason.invalid_code",
  "Missing Ura code": "emp.reason.missing_code",
};

/** The "why" cell in the reader's language: translated notes first, then known fixed reasons, then the stored text. */
export function reasonText(r: BulkRow, t: (k: string, p?: Record<string, string | number | undefined>) => string, time: (at: string | number | null | undefined) => string): string {
  if (r.issue) return t(`emp.issue.${r.issue}`);
  if (r.notes?.length) return r.notes.map((n) => noteLine(n, t, time)).join(" ");
  return r.reasons.map((x) => (FIXED_REASON[x] ? t(FIXED_REASON[x]) : x)).join("; ") || "—";
}

export function RowsTable({ rows }: { rows: BulkRow[] }) {
  const { t, time } = useI18n();
  // The "source and check" column only says something when a row came from a file or checked a PDF; a plain list of codes does not need it.
  const showEvidence = rows.some((r) => r.source || r.pdfSha256 || (r.pdf && r.pdf !== "not_given"));
  return (
    <div className="vr-table-wrap">
      <table className="vr-table stack" data-testid="bulk-rows">
        <thead>
          <tr>
            <th>{t("emp.col.row")}</th>
            {showEvidence && <th>{t("emp.col.evidence")}</th>}
            <th>{t("emp.col.code")}</th>
            <th>{t("emp.col.holder")}</th>
            <th>{t("emp.col.verdict")}</th>
            <th>{t("emp.col.name")}</th>
            <th>{t("emp.col.reasons")}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.row} data-verdict={r.verdict}>
              <td data-label={t("emp.col.row")}>{r.row}</td>
              {showEvidence && <td data-label={t("emp.col.evidence")}>
                <div style={{overflowWrap: "anywhere", maxWidth: 110, fontSize: 12.5}}>
                  {r.source && <strong>{r.source}<br /></strong>}
                  {t(r.pdfSha256 ? "emp.evidence.file" : "emp.evidence.code")}
                  {r.pdf && r.pdf !== "not_given" && <div>{t(`pdf.result.${r.pdf}`)}</div>}
                </div>
              </td>}
              <td data-label={t("emp.col.code")} className="vr-mono" style={{ whiteSpace: "nowrap" }}>{r.code || "—"}</td>
              <td data-label={t("emp.col.holder")}>{r.holderName || "—"}</td>
              <td data-label={t("emp.col.verdict")} className="vr-nowrap"><VerdictBadge v={r.verdict} /></td>
              <td data-label={t("emp.col.name")} className="vr-name">
                {r.nameMatch === null ? (
                  t("emp.name.unknown")
                ) : (
                  <span className={r.nameMatch ? (rowIsRed(r.verdict) ? "vr-same" : "vr-ok") : "vr-warn"}>{r.nameMatch ? <Check size={14} strokeWidth={3} aria-hidden /> : <X size={14} strokeWidth={3} aria-hidden />}{r.nameMatch ? t("emp.name.match") : t("emp.name.nomatch")}</span>
                )}
              </td>
              <td data-label={t("emp.col.reasons")} className="vr-why">{reasonText(r, t, time)}</td>
              <td data-label="">
                {isCertCode(r.code) && (
                  <Link className="vr-link" href={`/v/${r.code}`} target="_blank" rel="noopener">{t("emp.open")} <ExternalLink size={13} aria-hidden /></Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
