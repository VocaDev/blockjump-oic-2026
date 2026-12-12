"use client";
import type { ReactNode } from "react";
import { Shell, type NavItem } from "./_ui/components";
import { useMe } from "./_ui/hooks";
import { MeCtx } from "./_ui/me-context";
import { useLang } from "./_ui/lang";
import { FileBadge, FileSpreadsheet, Landmark, Plus, Users } from "lucide-react";

export default function IssuerLayout({ children }: { children: ReactNode }) {
  const me = useMe(["issuer_admin", "issuer_staff"]);
  const { L } = useLang();
  const nav: NavItem[] = [
    { href: "/issuer", label: L("Certifikatat", "Certificates"), icon: FileBadge },
    { href: "/issuer/issue", label: L("Lësho certifikatë", "Issue certificate"), icon: Plus },
    { href: "/issuer/bulk", label: L("Certifikatat e klasës", "Class certificates"), icon: FileSpreadsheet },
  ];
  // Staff never see the accreditation or staff pages (F1 "Done when").
  if (me?.role === "issuer_admin") {
    nav.push({ href: "/issuer/accreditation", label: L("Akreditimi", "Accreditation"), icon: Landmark }, { href: "/issuer/staff", label: L("Stafi", "Staff"), icon: Users });
  }
  return (
    <MeCtx.Provider value={me}>
      <Shell me={me} nav={nav}>{children}</Shell>
    </MeCtx.Provider>
  );
}
