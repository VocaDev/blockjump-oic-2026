"use client";
import { Inbox } from "lucide-react";
// T6 (Tringa): the organisation's activity log (GET /api/audit), newest first.
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import type { AuditEntry } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { errorText } from "../../issuer/_ui/hooks";
import { APP_NAME } from "@/lib/brand";

export default function AuditPage() {
  const { t, time } = useI18n();
  const [list, setList] = useState<AuditEntry[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    document.title = `${t("emp.nav.audit")} · ${APP_NAME}`;
  }, [t]);
  useEffect(() => {
    api.audit().then(setList, (e) => setErr(errorText(e)));
  }, []);
  return (
    <>
      <h1 className="u-h1">{t("emp.nav.audit")}</h1>
      <p className="u-sub">{t("emp.audit.intro")}</p>
      {err && <p className="u-alert err" role="alert">{err}</p>}
      {!list && !err && <p className="u-muted"><span className="u-spinner" aria-hidden />{t("emp.loading")}</p>}
      {list && list.length === 0 && (
        <section className="u-card u-empty"><span className="ic"><Inbox size={22} aria-hidden /></span>{t("emp.audit.empty")}</section>
      )}
      {list && list.length > 0 && (
        <section className="u-card">
          <div className="vr-table-wrap">
            <table className="vr-table stack" data-testid="audit-rows">
              <thead>
                <tr>
                  <th>{t("emp.audit.at")}</th>
                  <th>{t("emp.audit.actor")}</th>
                  <th>{t("emp.audit.action")}</th>
                  <th>{t("emp.audit.target")}</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a, i) => (
                  <tr key={i}>
                    <td data-label={t("emp.audit.at")}>{time(a.at)}</td>
                    <td data-label={t("emp.audit.actor")} style={{ overflowWrap: "anywhere" }}>{a.actor || "—"}</td>
                    <td data-label={t("emp.audit.action")}>{t(`action.${a.action}`)}</td>
                    <td data-label={t("emp.audit.target")} className="vr-mono">{a.target || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
