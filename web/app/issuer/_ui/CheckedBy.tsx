"use client";
import { Eye } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** "Checked by employers": a count and the last time, nothing about who. */
export function CheckedBy({ count, lastAt }: { count: number; lastAt?: string }) {
  const { lang, time } = useI18n();
  const sq = lang === "sq";
  const n = sq ? `${count} herë` : count === 1 ? "once" : `${count} times`;
  return (
    <span className="u-muted" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Eye size={14} aria-hidden />
      {sq ? "Kontrolluar nga punëdhënës:" : "Checked by employers:"} <b>{n}</b>
      {lastAt ? (sq ? `, së fundmi ${time(lastAt)}` : `, last ${time(lastAt)}`) : ""}
    </span>
  );
}
