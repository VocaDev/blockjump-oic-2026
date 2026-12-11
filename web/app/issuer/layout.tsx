"use client";
import type { ReactNode } from "react";
import { Shell, type NavItem } from "./_ui/components";
import { useMe } from "./_ui/hooks";
import { MeCtx } from "./_ui/me-context";
import { FileBadge, FileSpreadsheet, Landmark, Plus, Users } from "lucide-react";

export default function IssuerLayout({ children }: { children: ReactNode }) {
  const me = useMe(["issuer_admin", "issuer_staff"]);
  const nav: NavItem[] = [
    { href: "/issuer", label: "Certifikatat", icon: FileBadge },
    { href: "/issuer/issue", label: "Lësho certifikatë", icon: Plus },
    { href: "/issuer/bulk", label: "Lëshim me CSV", icon: FileSpreadsheet },
  ];
  // Staff never see the accreditation or staff pages (F1 "Done when").
  if (me?.role === "issuer_admin") {
    nav.push({ href: "/issuer/accreditation", label: "Akreditimi", icon: Landmark }, { href: "/issuer/staff", label: "Stafi", icon: Users });
  }
  return (
    <MeCtx.Provider value={me}>
      <Shell me={me} nav={nav}>{children}</Shell>
    </MeCtx.Provider>
  );
}
