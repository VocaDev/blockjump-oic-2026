"use client";
import type { ReactNode } from "react";
import { Shell } from "../issuer/_ui/components";
import { useMe } from "../issuer/_ui/hooks";
import { Building2 } from "lucide-react";

export default function AccreditorLayout({ children }: { children: ReactNode }) {
  const me = useMe(["accreditor"]);
  return <Shell me={me} nav={[{ href: "/accreditor", label: "Institucionet", icon: Building2 }]}>{children}</Shell>;
}
