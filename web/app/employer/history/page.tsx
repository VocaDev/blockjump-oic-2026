"use client";
// T6 (Tringa): saved checks of this organisation.
import { useEffect, useState } from "react";
import Link from "next/link";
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
      {list && list.length === 0 && <section className="vr-card vr-hint">{t("emp.history.empty")}</section>}
      {list && list.length > 0 && (
        <section className="vr-card">
          <ul className="vr-versions">
            {list.map((c) => (
              <li key={c.checkId} className="vr-row" style={{ justifyContent: "space-between" }}>
                <span>
                  <strong className="vr-mono" style={{ fontSize: 14 }}>{c.checkId}</strong>
                  <span className="meta"> · {time(c.createdAt)} · {t("emp.history.rows", { n: c.rowCount })}</span>
                </span>
                <Link className="vr-link" href={`/employer/history/${encodeURIComponent(c.checkId)}`}>{t("emp.open")} →</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
