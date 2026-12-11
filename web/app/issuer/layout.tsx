"use client";
import type { ReactNode } from "react";
import { Shell, type NavItem } from "./_ui/components";
import { useMe } from "./_ui/hooks";
import { MeCtx } from "./_ui/me-context";

export default function IssuerLayout({ children }: { children: ReactNode }) {
  const me = useMe(["issuer_admin", "issuer_staff"]);
  const nav: NavItem[] = [
    { href: "/issuer", label: "Certifikatat" },
    { href: "/issuer/issue", label: "Lësho certifikatë" },
    { href: "/issuer/bulk", label: "Lëshim me CSV" },
  ];
  // Staff never see the accreditation or staff pages (F1 "Done when").
  if (me?.role === "issuer_admin") {
    nav.push({ href: "/issuer/accreditation", label: "Akreditimi" }, { href: "/issuer/staff", label: "Stafi" });
  }
  return (
    <MeCtx.Provider value={me}>
      <Shell me={me} nav={nav}>{children}</Shell>
    </MeCtx.Provider>
  );
}
