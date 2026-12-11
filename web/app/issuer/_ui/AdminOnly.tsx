"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useIssuerMe } from "./me-context";

/** Staff who open an admin page by URL are sent back to the certificate list. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const me = useIssuerMe();
  const router = useRouter();
  useEffect(() => { if (me && me.role !== "issuer_admin") router.replace("/issuer"); }, [me, router]);
  return me?.role === "issuer_admin" ? <>{children}</> : null;
}
