"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import type { IssuerSummary } from "@/lib/api/types";
import { useIssuerMe } from "./me-context";

/** The logged-in user's own issuer record (matched by organisation name), or null while loading / unknown. */
export function useOwnIssuer() {
  const me = useIssuerMe();
  const [issuer, setIssuer] = useState<IssuerSummary | null>(null);
  useEffect(() => {
    if (!me) return;
    api.listIssuers().then((all) => setIssuer(all.find((i) => i.name === me.orgName) ?? null), () => setIssuer(null));
  }, [me]);
  return issuer;
}
