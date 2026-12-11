"use client";
// T6 (Tringa): per-row bulk results (also used for a saved check).
import Link from "next/link";
import { Check, ExternalLink, X } from "lucide-react";
import type { BulkRow } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { TONE } from "@/components/verdict/labels";

export function VerdictBadge({ v }: { v: BulkRow["verdict"] }) {
  const { t } = useI18n();
  return <span className={`vr-badge ${TONE[v]}`}>{t(`verdict.${v}`)}</span>;
}

export function summary(rows: BulkRow[]) {
  const valid = rows.filter((r) => r.verdict === "valid" && r.nameMatch !== false).length;
  return { n: rows.length, valid, problems: rows.length - valid };
}

export function RowsTable({ rows }: { rows: BulkRow[] }) {
  const { t } = useI18n();
  return (
    <div className="vr-table-wrap">
      <table className="vr-table stack" data-testid="bulk-rows">
        <thead>
          <tr>
            <th>{t("emp.col.row")}</th>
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
              <td data-label={t("emp.col.code")} className="vr-mono">{r.code || "—"}</td>
              <td data-label={t("emp.col.holder")}>{r.holderName || "—"}</td>
              <td data-label={t("emp.col.verdict")}><VerdictBadge v={r.verdict} /></td>
              <td data-label={t("emp.col.name")}>
                {r.nameMatch === null ? (
                  t("emp.name.unknown")
                ) : (
                  <span className={r.nameMatch ? "vr-ok" : "vr-bad"}>{r.nameMatch ? <Check size={14} strokeWidth={3} aria-hidden /> : <X size={14} strokeWidth={3} aria-hidden />}{r.nameMatch ? t("emp.name.match") : t("emp.name.nomatch")}</span>
                )}
              </td>
              <td data-label={t("emp.col.reasons")}>{r.reasons.join("; ") || "—"}</td>
              <td data-label="">
                {/^URA-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(r.code) && (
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
