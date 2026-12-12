"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { VerifyView } from "@/components/verdict/VerifyView";
import { useI18n } from "@/lib/i18n";
import { normCode } from "@/lib/verify/code";
import { APP_NAME } from "@/lib/brand";

export function CodePage({ raw }: { raw: string }) {
  const router = useRouter();
  const { t } = useI18n();
  const code = normCode(raw);
  // /v/ura%207k2m%209qxd → /v/URA-7K2M-9QXD (one canonical URL per certificate)
  useEffect(() => {
    if (code !== raw) router.replace(`/v/${encodeURIComponent(code)}${window.location.search}`);
  }, [code, raw, router]);
  useEffect(() => {
    document.title = `${code} · ${t("verify.title")} · ${APP_NAME}`;
  }, [code, t]);
  return <VerifyView key={code} code={code} />;
}
