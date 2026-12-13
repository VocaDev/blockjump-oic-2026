"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import type { Me, Role } from "@/lib/api/types";
import { getLang, tr } from "./lang-core";
import { translate } from "@/lib/i18n/dict";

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

const SCHOOL_ERRORS = [
  "school_not_verified", "invalid_nui", "invalid_reason", "invalid_accreditation",
  "invalid_website", "invalid_email", "free_mail", "domain_mismatch", "no_code", "wrong_code", "code_expired",
  "too_many_attempts", "too_many_requests", "mail_failed", "email_not_verified", "domain_taken", "mail_not_configured",
];

const AUTH_ERRORS = ["bad_credentials", "login_rate_limited"];

export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    if (AUTH_ERRORS.includes(e.code)) return translate(getLang(), `auth.error.${e.code}`);
    if (e.code === "wrong_code") {
      const left = /(\d+) tr(?:y|ies) left/.exec(e.message)?.[1];
      if (left) return translate(getLang(), "school.error.wrong_code_left", { n: left });
    }
    if (SCHOOL_ERRORS.includes(e.code))
      return translate(getLang(), `school.error.${e.code}`);
    if (e.code === "key_not_on_device") return tr("Çelësi i kësaj shkolle është në një pajisje tjetër. Lëshojeni nga ajo pajisje, ose krijoni një çelës të ri te Cilësimet.", "This school's key is on another device. Issue from that device, or make a new key in Settings.");
    if (e.code === "bad_signature" || e.code === "key_changed") return tr(`Nënshkrimi nuk u pranua; asgjë nuk u shkrua. (${e.message})`, `The signature was not accepted; nothing was written. (${e.message})`);
    if (e.code === "chain_unreachable" || e.code === "registry_unreachable") return tr("Zinxhiri ose regjistri nuk u përgjigj. Asgjë nuk u ruajt si e suksesshme; provoni përsëri pas pak.", "The chain or the registry did not answer. Nothing was saved as successful; try again in a moment.");
    if (e.status === 502) return tr(`Regjistri ose zinxhiri nuk e konfirmoi veprimin. Asgjë nuk u ruajt si e suksesshme. (${e.message})`, `The Registry or the chain did not confirm the action. Nothing was saved as successful. (${e.message})`);
    return e.message;
  }
  if (e instanceof TypeError) return tr("Nuk mund të lidhemi me serverin. Kontrolloni internetin dhe provoni përsëri.", "Cannot reach the server. Check your connection and try again.");
  return e instanceof Error ? e.message : tr("Diçka shkoi keq.", "Something went wrong.");
}
