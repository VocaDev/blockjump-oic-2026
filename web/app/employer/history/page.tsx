"use client";
// T6 (Tringa): saved checks of this organisation.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileSpreadsheet, Inbox } from "lucide-react";
import { api } from "@/lib/api/client";
import type { SavedCheckSummary } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { errorText } from "../../issuer/_ui/hooks";

export default function HistoryPage() {
  const { t, time } = useI18n();
  const [list, setList] = useState<SavedCheckSummary[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    document.title = `${t("emp.nav.history")} · Ura`;
  }, [t]);
  useEffect(() => {
    api.listChecks().then(setList, (e) => setErr(errorText(e)));
  }, []);
  return (
    <>
      <h1 className="vr-h1">{t("emp.nav.history")}</h1>
      <p className="vr-sub">{t("emp.history.intro")}</p>
      {err && <p className="vr-err" role="alert">{err}</p>}
      {!list && !err && <p className="vr-hint"><span className="vr-spin" aria-hidden />{t("emp.loading")}</p>}
      {list && list.length === 0 && (
        <section className="vr-card vr-empty"><span className="ic"><Inbox size={22} aria-hidden /></span>{t("emp.history.empty")}</section>
      )}
      {list && list.length > 0 && (
        <section className="vr-card">
          <ul className="vr-list">
            {list.map((c) => (
              <li key={c.checkId}>
                <span className="ic" aria-hidden><FileSpreadsheet size={17} /></span>
                <span className="body">
                  <strong className="vr-mono" style={{ fontSize: 13.5 }}>{c.checkId}</strong>
                  <div className="meta">{time(c.createdAt)} · {t("emp.history.rows", { n: c.rowCount })}</div>
                </span>
                <Link className="vr-btn ghost small" href={`/employer/history/${encodeURIComponent(c.checkId)}`}>{t("emp.open")} <ArrowRight size={14} aria-hidden /></Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
