// Next step on a result that is not green: ask the school, or invite a school that is not on Diplomark yet.
// Both are plain mailto links. They carry the certificate CODE and never the candidate's name (the page does not
// know it, and the helpers below do not take one).
import type { PublicRecord } from "@/lib/api/types";
import type { Lang } from "@/lib/i18n";
import { APP_NAME } from "@/lib/brand";

const TEXT = {
  sq: {
    askSubject: (code: string) => `Kontroll i certifikatës ${code}`,
    askBody: (code: string, url: string) => `Përshëndetje,\n\nPo e kontrolloj certifikatën me kodin ${code} dhe rezultati nuk ishte plotësisht i gjelbër (${url}).\nMund të ma konfirmoni nëse e keni lëshuar ju dhe në çfarë gjendje është?\n\nFaleminderit.`,
    inviteSubject: `Certifikatat tuaja mund të kontrollohen në ${APP_NAME}`,
    inviteBody: (url: string) => `Përshëndetje,\n\nNjë punëdhënës po provoi të kontrollojë një certifikatë të shkollës suaj dhe nuk gjeti asnjë regjistrim. ${APP_NAME} u lejon shkollave të regjistrojnë PDF-të që i lëshojnë tashmë, pa ndryshuar dizajnin, që çdokush t'i kontrollojë falas. Shkollat: 250 certifikatat e para në vit falas.\n\n${url}`,
  },
  en: {
    askSubject: (code: string) => `Checking certificate ${code}`,
    askBody: (code: string, url: string) => `Hello,\n\nI am checking the certificate with code ${code} and the result was not fully green (${url}).\nCould you confirm whether you issued it, and in what state it is?\n\nThank you.`,
    inviteSubject: `Your certificates can be checked on ${APP_NAME}`,
    inviteBody: (url: string) => `Hello,\n\nAn employer just tried to check a certificate from your school and found no record. ${APP_NAME} lets schools register the PDFs they already issue, without changing their design, so anyone can check them for free. Schools: first 250 certificates a year free.\n\n${url}`,
  },
  de: {
    askSubject: (code: string) => `Prüfung des Zertifikats ${code}`,
    askBody: (code: string, url: string) => `Guten Tag,\n\nich prüfe das Zertifikat mit dem Code ${code}, und das Ergebnis war nicht ganz grün (${url}).\nKönnen Sie bestätigen, ob Sie es ausgestellt haben und in welchem Zustand es ist?\n\nVielen Dank.`,
    inviteSubject: `Ihre Zertifikate können bei ${APP_NAME} geprüft werden`,
    inviteBody: (url: string) => `Guten Tag,\n\nein Arbeitgeber wollte gerade ein Zertifikat Ihrer Schule prüfen und fand keinen Eintrag. ${APP_NAME} lässt Schulen die PDFs registrieren, die sie ohnehin ausstellen, ohne ihr Design zu ändern, damit jeder sie kostenlos prüfen kann. Schulen: die ersten 250 Zertifikate pro Jahr kostenlos.\n\n${url}`,
  },
};
const T = (lang: Lang) => TEXT[lang] ?? TEXT.en;

export const nextStepText = {
  sq: { title: "Hapi tjetër", ask: "Pyet shkollën", askHint: "Hap një email me kodin e plotësuar.", school: "Shiko faqen publike të shkollës", schoolHint: "Hap faqen publike të shkollës: historiku i saj dhe kontrolli i kodit. Nuk dërgon asnjë email.", invite: "Shkolla nuk është ende në Diplomark? Ftojeni", inviteHint: "Hap një email me një tekst të shkurtër ftese; shtoni vetë marrësin." },
  en: { title: "Next step", ask: "Ask the school", askHint: "Opens an email with the code filled in.", school: "See the school's public page", schoolHint: "Opens the school's public page: its history and the code check. It does not send an email.", invite: "Is the school not on Diplomark yet? Invite it", inviteHint: "Opens an email with a short invitation; add the recipient yourself." },
  de: { title: "Nächster Schritt", ask: "Schule fragen", askHint: "Öffnet eine E-Mail mit eingetragenem Code.", school: "Öffentliche Seite der Schule ansehen", schoolHint: "Öffnet die öffentliche Seite der Schule: Verlauf und Codeprüfung. Es wird keine E-Mail gesendet.", invite: "Die Schule ist noch nicht bei Diplomark? Einladen", inviteHint: "Öffnet eine E-Mail mit kurzem Einladungstext; Empfänger selbst eintragen." },
};
export const stepText = (lang: Lang) => nextStepText[lang] ?? nextStepText.en;

const mailto = (to: string, subject: string, body: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Issuer id of the school behind a record (from the latest ISSUER TAR version), or null. */
export function issuerIdOf(rec: Pick<PublicRecord, "issuer"> | null | undefined): string | null {
  const latest = [...(rec?.issuer.versions ?? [])].sort((a, b) => a.n - b.n).at(-1);
  if (!latest) return null;
  try {
    const id = (JSON.parse(latest.raw) as { issuerId?: unknown }).issuerId;
    return typeof id === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(id) ? id : null;
  } catch { return null; }
}

/** A mailto only when a contact address is passed in (the verify page has none: schools' addresses are never public); otherwise the school's public page, with the code. */
export function askSchoolHref(o: { code: string; origin: string; lang: Lang; issuerId?: string | null; contactEmail?: string | null }): string | null {
  const url = `${o.origin}/v/${o.code}`;
  if (o.contactEmail && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(o.contactEmail))
    return mailto(o.contactEmail, T(o.lang).askSubject(o.code), T(o.lang).askBody(o.code, url));
  return o.issuerId ? `/s/${encodeURIComponent(o.issuerId)}?code=${encodeURIComponent(o.code)}` : null;
}

/** A mailto without a recipient: the employer picks the school's address. Nothing about the candidate. */
export const inviteSchoolHref = (o: { origin: string; lang: Lang }): string => mailto("", T(o.lang).inviteSubject, T(o.lang).inviteBody(o.origin));
