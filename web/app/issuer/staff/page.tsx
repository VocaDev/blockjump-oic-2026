"use client";
import { Check, Minus } from "lucide-react";
import { AdminOnly } from "../_ui/AdminOnly";
import { useIssuerMe } from "../_ui/me-context";
import { useTitle } from "../_ui/components";
import { PageHeader } from "../_ui/kit";

const PERMS: [string, boolean, boolean][] = [
  ["Lëshon certifikata (një nga një ose me CSV)", true, true],
  ["Revokon dhe korrigjon", true, true],
  ["Sheh akreditimin e institucionit", true, false],
  ["Sheh stafin", true, false],
];

export default function StaffPage() {
  const me = useIssuerMe();
  useTitle("Stafi");
  return (
    <AdminOnly>
      <PageHeader eyebrow={me?.orgName} title="Stafi" sub={`Kush mund të lëshojë dhe revokojë certifikata për ${me?.orgName ?? "institucionin"}.`} />
      <div className="u-card flush">
        <table className="u-table stack">
          <thead><tr><th>Llogaria</th><th>Roli</th></tr></thead>
          <tbody>
            <tr>
              <td data-label="Llogaria"><span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}><span className="u-avatar" aria-hidden>{me?.email.slice(0, 2)}</span><span><span className="u-cell-main">{me?.email}</span><span className="u-cell-sub">Ju</span></span></span></td>
              <td data-label="Roli"><span className="u-badge green">Admin</span></td>
            </tr>
            <tr>
              <td data-label="Llogaria"><span className="u-muted">Llogaritë e stafit (seed)</span></td>
              <td data-label="Roli"><span className="u-badge grey">Staf</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="u-card flush">
        <table className="u-table">
          <caption className="u-sr">Çfarë mund të bëjë secili rol</caption>
          <thead><tr><th>Leja</th><th style={{ textAlign: "center" }}>Admin</th><th style={{ textAlign: "center" }}>Staf</th></tr></thead>
          <tbody>
            {PERMS.map(([p, a, s]) => (
              <tr key={p}>
                <td>{p}</td>
                {[a, s].map((v, i) => (
                  <td key={i} style={{ textAlign: "center" }}>
                    {v ? <Check size={16} style={{ color: "var(--u-ok)" }} aria-label="Po" /> : <Minus size={16} style={{ color: "var(--u-ink-4)" }} aria-label="Jo" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="u-muted">Në demo llogaritë janë të mbjella (seed). Ftesat dhe shtimi i stafit nuk janë pjesë e MVP-së.</p>
    </AdminOnly>
  );
}
