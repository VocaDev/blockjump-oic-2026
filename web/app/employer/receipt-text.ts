// Strings of the check receipt box (sq / en / de). Kept here so the shared dictionaries are not touched.
import type { Lang } from "@/lib/i18n";

const T = {
  sq: {
    title: "Kuitanca e kontrollit",
    recorded: "Kuitanca u regjistrua në zinxhir",
    tar: "ID e TAR",
    block: "Koha e bllokut",
    explorer: "Hap në explorer",
    what: "Provon çfarë keni kontrolluar dhe kur: regjistrat e certifikatave, versionin, rezultatin dhe një hash të listës. Pa emra e pa kode.",
    pending: "Kuitanca në pritje",
    pendingWhy: "Kontrolli u ruajt. Kuitanca nuk është shkruar ende në zinxhir.",
    retry: "Provo përsëri",
    retrying: "Duke shkruar…",
    stillPending: "Ende në pritje. Provoni përsëri pas pak.",
  },
  en: {
    title: "Check receipt",
    recorded: "Receipt recorded on chain",
    tar: "TAR id",
    block: "Block time",
    explorer: "Open in explorer",
    what: "Proves what you checked and when: the certificate records, their version, the verdict and a hash of your list. No names, no codes.",
    pending: "Receipt pending",
    pendingWhy: "The check is saved. The receipt is not on the chain yet.",
    retry: "Retry",
    retrying: "Writing…",
    stillPending: "Still pending. Try again in a moment.",
  },
  de: {
    title: "Prüfquittung",
    recorded: "Quittung auf der Chain gespeichert",
    tar: "TAR-ID",
    block: "Blockzeit",
    explorer: "Im Explorer öffnen",
    what: "Belegt, was Sie wann geprüft haben: die Zertifikatsdatensätze, ihre Version, das Ergebnis und einen Hash Ihrer Liste. Keine Namen, keine Codes.",
    pending: "Quittung ausstehend",
    pendingWhy: "Die Prüfung ist gespeichert. Die Quittung ist noch nicht auf der Chain.",
    retry: "Erneut versuchen",
    retrying: "Wird geschrieben…",
    stillPending: "Noch ausstehend. Bitte gleich noch einmal versuchen.",
  },
} as const;

export const receiptText = (lang: Lang) => T[lang] ?? T.en;
