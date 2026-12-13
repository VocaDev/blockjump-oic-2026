"use client";
import { Check, Minus } from "lucide-react";
import { AdminOnly } from "../_ui/AdminOnly";
import { useIssuerMe } from "../_ui/me-context";
import { useTitle } from "../_ui/components";
import { PageHeader } from "../_ui/kit";
import { useLang } from "../_ui/lang";


export default function StaffPage() {
  const me = useIssuerMe();
  const { L } = useLang();
  useTitle(L("Stafi", "Staff"));
  const PERMS: [string, boolean, boolean][] = [
    [L("Lëshon certifikata (një nga një ose nga Excel)", "Issues certificates (one by one or from Excel)"), true, true],
    [L("Revokon dhe korrigjon", "Revokes and corrects"), true, true],
    [L("Sheh akreditimin e institucionit", "Sees the institution's accreditation"), true, false],
    [L("Sheh stafin", "Sees the staff list"), true, false],
  ];
  return (
    <AdminOnly>
      <PageHeader title={L("Stafi", "Staff")} sub={L(`Kush mund të lëshojë dhe revokojë certifikata për ${me?.orgName ?? "institucionin"}.`, `Who can issue and revoke certificates for ${me?.orgName ?? "the institution"}.`)} />
      <div className="u-card flush">
        <table className="u-table stack">
          <thead><tr><th>{L("Llogaria", "Account")}</th><th>{L("Roli", "Role")}</th></tr></thead>
          <tbody>
            <tr>
              <td data-label={L("Llogaria", "Account")}><span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}><span className="u-avatar" aria-hidden>{me?.email.slice(0, 2)}</span><span><span className="u-cell-main">{me?.email}</span><span className="u-cell-sub">{L("Ju", "You")}</span></span></span></td>
              <td data-label={L("Roli", "Role")}><span className="u-badge green">Admin</span></td>
            </tr>
            <tr>
              <td data-label={L("Llogaria", "Account")}><span className="u-muted">{L("Llogaritë e stafit (seed)", "Staff accounts (seed)")}</span></td>
              <td data-label={L("Roli", "Role")}><span className="u-badge grey">{L("Staf", "Staff")}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="u-card flush">
        <table className="u-table">
          <caption className="u-sr">{L("Çfarë mund të bëjë secili rol", "What each role can do")}</caption>
          <thead><tr><th>{L("Leja", "Permission")}</th><th style={{ textAlign: "center" }}>Admin</th><th style={{ textAlign: "center" }}>{L("Staf", "Staff")}</th></tr></thead>
          <tbody>
            {PERMS.map(([p, a, s]) => (
              <tr key={p}>
                <td>{p}</td>
                {[a, s].map((v, i) => (
                  <td key={i} style={{ textAlign: "center" }}>
                    {v ? <Check size={16} style={{ color: "var(--u-ok)" }} aria-label={L("Po", "Yes")} /> : <Minus size={16} style={{ color: "var(--u-ink-4)" }} aria-label={L("Jo", "No")} />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="u-muted">{L("Në demo llogaritë janë të mbjella (seed). Ftesat dhe shtimi i stafit nuk janë pjesë e MVP-së.", "In the demo the accounts are seeded. Invites and adding staff are not part of the MVP.")}</p>
    </AdminOnly>
  );
}
