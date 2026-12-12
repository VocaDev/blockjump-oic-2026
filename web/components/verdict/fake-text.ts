// Strings of the "Try to fake it" demo and the LinkedIn button on the verify page (sq / en / de).
// Kept here so the shared dictionaries are not touched.
import type { Lang } from "@/lib/i18n";
import type { FakeChange } from "@/lib/verify/fake";

const T = {
  sq: {
    btn: "Provoje ta falsifikosh",
    title: "Demonstrim: provoje ta falsifikosh",
    lead: "Ndryshojmë një gjë të dukshme në kopje, brenda shfletuesit tënd, dhe e kontrollojmë përsëri me të njëjtin hash. Asgjë nuk shkarkohet dhe asgjë nuk dërgohet.",
    label: "DEMONSTRIM: rezultati i vërtetë më sipër nuk ndryshon.",
    original: "Origjinali",
    originalOk: "përputhet me zinxhirin",
    edited: "Kopja e ndryshuar",
    editedBad: "nuk përputhet: kjo është ajo që do të shihte një punëdhënës",
    hash: "Hash i llogaritur",
    chain: "Hash i regjistruar",
    close: "Mbyll demonstrimin",
    field: (f: string, a: string, b: string) => `Ndryshuam ${f === "grade" ? "notën" : "programin"}: "${a}" → "${b}"`,
    text: "Shtuam një karakter në regjistrim.",
    byte: (i: number) => `Ndryshuam një bajt të skedarit (pozita ${i}).`,
    running: "Duke llogaritur…",
    fail: "Demonstrimi nuk funksionoi në këtë shfletues.",
    li: "Shto në LinkedIn",
    liHint: "Hap formularin e LinkedIn për ta shtuar këtë certifikatë.",
  },
  en: {
    btn: "Try to fake it",
    title: "Demonstration: try to fake it",
    lead: "We change one visible thing in the copy, inside your browser, and run the same hash check again. Nothing is downloaded and nothing is sent.",
    label: "DEMONSTRATION: the real result above does not change.",
    original: "Original",
    originalOk: "matches the chain",
    edited: "Edited copy",
    editedBad: "does not match the chain: this is what an employer would see",
    hash: "Calculated hash",
    chain: "Registered hash",
    close: "Close the demonstration",
    field: (f: string, a: string, b: string) => `We changed the ${f === "grade" ? "grade" : "programme"}: "${a}" → "${b}"`,
    text: "We added one character to the record.",
    byte: (i: number) => `We changed one byte of the file (position ${i}).`,
    running: "Calculating…",
    fail: "The demonstration did not work in this browser.",
    li: "Add to LinkedIn",
    liHint: "Opens LinkedIn's form to add this certificate to a profile.",
  },
  de: {
    btn: "Fälschen ausprobieren",
    title: "Demonstration: Fälschen ausprobieren",
    lead: "Wir ändern in der Kopie eine sichtbare Angabe, nur in Ihrem Browser, und prüfen sie erneut mit demselben Hash. Nichts wird heruntergeladen und nichts gesendet.",
    label: "DEMONSTRATION: Das echte Ergebnis oben bleibt unverändert.",
    original: "Original",
    originalOk: "stimmt mit der Chain überein",
    edited: "Geänderte Kopie",
    editedBad: "stimmt nicht überein: so würde es ein Arbeitgeber sehen",
    hash: "Berechneter Hash",
    chain: "Registrierter Hash",
    close: "Demonstration schließen",
    field: (f: string, a: string, b: string) => `Geändert: ${f === "grade" ? "Note" : "Programm"}: „${a}“ → „${b}“`,
    text: "Wir haben dem Eintrag ein Zeichen hinzugefügt.",
    byte: (i: number) => `Wir haben ein Byte der Datei geändert (Position ${i}).`,
    running: "Wird berechnet…",
    fail: "Die Demonstration funktionierte in diesem Browser nicht.",
    li: "Zu LinkedIn hinzufügen",
    liHint: "Öffnet das LinkedIn-Formular, um dieses Zertifikat einem Profil hinzuzufügen.",
  },
} as const;

export const fakeText = (lang: Lang) => T[lang] ?? T.en;

export function describeChange(lang: Lang, c: FakeChange): string {
  const x = fakeText(lang);
  return c.kind === "field" ? x.field(c.field, c.from, c.to) : c.kind === "byte" ? x.byte(c.index) : x.text;
}
