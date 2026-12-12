// "Add to LinkedIn" link and the ready-to-send graduate text. Pure functions, no personal data in the URL.
// Parameter names: LinkedIn's Add to Profile certification URL (startTask=CERTIFICATION_NAME, name, organizationName,
// issueYear, issueMonth, certUrl, certId). LinkedIn's own FAQ (https://www.linkedin.com/help/linkedin/answer/a528030)
// says links are no longer customised per certificate: the profile form may open WITHOUT prefilled fields. So the
// graduate text below also lists every value to paste, and the page offers a copy button for each.

export type ShareLang = "sq" | "en" | "de";
export const SHARE_LANGS: readonly ShareLang[] = ["sq", "en", "de"];

export type ShareCert = {
  programme: string;
  issuerName: string;
  issuedOn: string; // YYYY-MM-DD
  code: string;
  verifyUrl: string;
};

const LINKEDIN_ADD = "https://www.linkedin.com/profile/add";

/** Only programme, school name, issue year and month, code and verify URL go in. Never the holder's name. */
export function linkedInAddUrl(c: ShareCert): string {
  const q = new URLSearchParams();
  q.set("startTask", "CERTIFICATION_NAME");
  q.set("name", c.programme);
  q.set("organizationName", c.issuerName);
  const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(c.issuedOn);
  if (m) { q.set("issueYear", m[1]); q.set("issueMonth", String(Number(m[2]))); }
  q.set("certUrl", c.verifyUrl);
  q.set("certId", c.code);
  // URLSearchParams writes spaces as "+"; LinkedIn expects percent-encoding.
  return `${LINKEDIN_ADD}?${q.toString().replace(/\+/g, "%20")}`;
}

const MONTHS: Record<ShareLang, string[]> = {
  sq: ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
};

function dayText(lang: ShareLang, ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return ymd;
  const [y, mo, d] = [m[1], Number(m[2]), Number(m[3])];
  const month = MONTHS[lang][mo - 1] ?? m[2];
  return lang === "en" ? `${month} ${d}, ${y}` : lang === "de" ? `${d}. ${month} ${y}` : `${d} ${month} ${y}`;
}

/** Text the school pastes into its email to the graduate. The greeting uses the holder's name locally; it is not put in any URL. */
export function graduateText(lang: ShareLang, c: ShareCert & { holderName?: string }): string {
  const who = c.holderName?.trim();
  const date = dayText(lang, c.issuedOn);
  const li = linkedInAddUrl(c);
  if (lang === "de") return [
    who ? `Guten Tag ${who},` : "Guten Tag,", "",
    `Ihr Zertifikat „${c.programme}“ (${c.issuerName}, ausgestellt am ${date}) ist jetzt prüfbar.`,
    `Jeder kann es hier verifizieren: ${c.verifyUrl}`, "",
    `Auf LinkedIn hinzufügen: ${li}`,
    `Falls LinkedIn die Felder nicht ausfüllt: Name „${c.programme}“, Organisation „${c.issuerName}“, Ausstellungsdatum ${date}, Zertifikats-ID ${c.code}, Zertifikats-URL ${c.verifyUrl}`, "",
    `Mit freundlichen Grüßen`, c.issuerName,
  ].join("\n");
  if (lang === "en") return [
    who ? `Dear ${who},` : "Hello,", "",
    `Your certificate "${c.programme}" (${c.issuerName}, issued ${date}) can now be verified by anyone.`,
    `Verification link: ${c.verifyUrl}`, "",
    `Add it to LinkedIn: ${li}`,
    `If LinkedIn does not fill in the fields: name "${c.programme}", organisation "${c.issuerName}", issue date ${date}, credential ID ${c.code}, credential URL ${c.verifyUrl}`, "",
    `Kind regards,`, c.issuerName,
  ].join("\n");
  return [
    who ? `Përshëndetje ${who},` : "Përshëndetje,", "",
    `Certifikata juaj "${c.programme}" (${c.issuerName}, lëshuar më ${date}) tani mund të verifikohet nga kushdo.`,
    `Lidhja e verifikimit: ${c.verifyUrl}`, "",
    `Shtojeni në LinkedIn: ${li}`,
    `Nëse LinkedIn nuk i plotëson fushat: emri "${c.programme}", organizata "${c.issuerName}", data e lëshimit ${date}, ID e certifikatës ${c.code}, URL e certifikatës ${c.verifyUrl}`, "",
    `Me respekt,`, c.issuerName,
  ].join("\n");
}
