"use client";
import { useState } from "react";
import { Mail, Share2 } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { graduateText, linkedInAddUrl, SHARE_LANGS, type ShareLang } from "@/lib/share/linkedin";
import { CopyButton } from "../../_ui/components";
import { useLang } from "../../_ui/lang";

const LANG_NAME: Record<ShareLang, string> = { sq: "Shqip", en: "English", de: "Deutsch" };

/** Share a certificate: verification link, "Add to LinkedIn", and a text for the school's email to the graduate. */
export function ShareCard({ cert, issuerName }: { cert: CertSummary; issuerName: string }) {
  const { L, lang } = useLang();
  const [textLang, setTextLang] = useState<ShareLang | null>(null);
  const shown: ShareLang = textLang ?? (lang === "en" ? "en" : "sq");
  const share = { programme: cert.programme, issuerName, issuedOn: cert.issuedOn, code: cert.code, verifyUrl: cert.verifyUrl };
  const text = graduateText(shown, { ...share, holderName: cert.holderName });
  return (
    <div className="u-card" style={{ marginTop: 18 }}>
      <div className="u-section-title"><div>
        <b>{L("Ndaje me diplomantin", "Share with the graduate")}</b>
        <small>{L("Lidhja e verifikimit dhe \"Shto në LinkedIn\". Në lidhjen e LinkedIn shkon vetëm programi, shkolla, data, kodi dhe lidhja publike, jo emri.", "The verification link and \"Add to LinkedIn\". Only the programme, school, date, code and public link go into the LinkedIn link, not the name.")}</small>
      </div></div>
      <div className="u-row" style={{ gap: 8 }}>
        <CopyButton text={cert.verifyUrl} label={L("Kopjo lidhjen e verifikimit", "Copy verification link")} />
        <a className="u-btn primary" href={linkedInAddUrl(share)} target="_blank" rel="noopener noreferrer">
          <Share2 size={16} aria-hidden /> {L("Shto në LinkedIn", "Add to LinkedIn")}
        </a>
      </div>
      <p className="u-muted" style={{ margin: "10px 0 0", fontSize: 12.5 }}>
        {L("LinkedIn mund të hapë formularin pa i plotësuar fushat. Teksti më poshtë i ka të gjitha vlerat për ngjitje.", "LinkedIn may open the form without filling in the fields. The text below lists every value to paste.")}
      </p>
      <div className="u-row" style={{ gap: 8, margin: "14px 0 8px" }}>
        <b style={{ fontSize: 13 }}><Mail size={14} aria-hidden /> {L("Tekst për email-in", "Text for the email")}</b>
        <div role="group" aria-label={L("Gjuha e tekstit", "Text language")} className="u-row" style={{ gap: 4 }}>
          {SHARE_LANGS.map((l) => (
            <button key={l} type="button" className="u-btn ghost" style={{ padding: "2px 10px" }} aria-pressed={shown === l} onClick={() => setTextLang(l)}>{LANG_NAME[l]}</button>
          ))}
        </div>
        <CopyButton text={text} label={L("Kopjo tekstin", "Copy text")} />
      </div>
      <textarea className="u-textarea" readOnly rows={9} value={text} lang={shown} aria-label={L("Teksti për diplomantin", "Text for the graduate")} onFocus={(e) => e.currentTarget.select()} />
    </div>
  );
}
