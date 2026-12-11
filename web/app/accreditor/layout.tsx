"use client";
import type { ReactNode } from "react";
import { Shell } from "../issuer/_ui/components";
import { useMe } from "../issuer/_ui/hooks";

export default function AccreditorLayout({ children }: { children: ReactNode }) {
  const me = useMe(["accreditor"]);
  return <Shell me={me} nav={[{ href: "/accreditor", label: "Institucionet" }]}>{children}</Shell>;
}
