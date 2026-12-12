"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import type { IssuerSummary } from "@/lib/api/types";
import { useIssuerMe } from "./me-context";

/** The logged-in user's issuer record, or null while loading or unavailable. */
export function useOwnIssuer() {
  const me = useIssuerMe();
  const [issuer, setIssuer] = useState<IssuerSummary | null>(null);
  useEffect(() => {
    if (!me) return;
    let active = true;
    api.issuerProfile().then((school) => { if (active) setIssuer(school); }, () => { if (active) setIssuer(null); });
    return () => { active = false; };
  }, [me]);
  return issuer;
}
