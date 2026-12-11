"use client";
import { AdminOnly } from "../_ui/AdminOnly";
import { useIssuerMe } from "../_ui/me-context";
import { useTitle } from "../_ui/components";

export default function StaffPage() {
  const me = useIssuerMe();
  useTitle("Stafi");
  return (
    <AdminOnly>
      <h1 className="u-h1">Stafi</h1>
      <p className="u-sub">Kush mund të lëshojë dhe revokojë certifikata për {me?.orgName}.</p>
      <div className="u-card">
        <table className="u-table stack">
          <thead><tr><th>Email</th><th>Roli</th><th>Mund të</th></tr></thead>
          <tbody>
            <tr><td data-label="Email">{me?.email}</td><td data-label="Roli">Admin</td><td data-label="Mund të">Lëshojë, revokojë, shohë akreditimin dhe stafin</td></tr>
            <tr><td data-label="Email" className="u-muted">llogaritë e stafit</td><td data-label="Roli">Staf</td><td data-label="Mund të">Lëshojë dhe revokojë</td></tr>
          </tbody>
        </table>
      </div>
      <p className="u-muted">Në demo llogaritë janë të mbjella (seed). Ftesat dhe shtimi i stafit nuk janë pjesë e MVP-së.</p>
    </AdminOnly>
  );
}
