"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import type { Me, Role } from "@/lib/api/types";

/** Where each role lands after login. */
export function homeFor(role: Role): string {
  if (role === "accreditor") return "/accreditor";
  if (role === "verifier") return "/employer";
  return "/issuer";
}

/** Loads the current user; sends them to /login (no session) or to their own home (wrong role). */
export function useMe(allowed: Role[]) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const key = allowed.join(",");
  useEffect(() => {
    let live = true;
    api.me().then(
      (m) => {
        if (!live) return;
        if (!allowed.includes(m.role)) router.replace(homeFor(m.role));
        else setMe(m);
      },
      () => live && router.replace("/login"),
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, router]);
  return me;
}

export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 502) return `Regjistri ose zinxhiri nuk e konfirmoi veprimin. Asgjë nuk u ruajt si e suksesshme. (${e.message})`;
    return e.message;
  }
  if (e instanceof TypeError) return "Nuk mund të lidhemi me serverin. Kontrolloni internetin dhe provoni përsëri.";
  return e instanceof Error ? e.message : "Diçka shkoi keq.";
}
