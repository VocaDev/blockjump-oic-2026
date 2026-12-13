"use client";
// Five separate facts, each with its own state, so one check is never mistaken for another:
// issuer (when recorded), award status, the file, the name, the school's signature. Built from what the engine already returned.
import { Building2, FileCheck2, ListChecks, PenLine, ShieldCheck, UserCheck } from "lucide-react";
import { hasExpired } from "@/lib/certs/dates";
import { isVerified, verificationStatus } from "@/lib/issuers/details";
import { useI18n } from "@/lib/i18n";
import type { VerifyOutcome } from "@/lib/verify/types";
import { statusText, isRed, isTrusted } from "./labels";
import type { NameState } from "./NameCheck";
import { signatureFact } from "./signature-fact";
import "./verdict.css";

type Tone = "green" | "amber" | "red" | "grey";

export function FourFacts({ r, name, nameInput, fileOther = false }: { r: VerifyOutcome; name: NameState; nameInput: boolean; fileOther?: boolean }) {
  const { t, time, day } = useI18n();
  // when the record itself failed the check (anything but "only the file differs"), its facts are not shown
  const trusted = isTrusted(r); // an invalid or missing school signature is forged, so not trusted
  const latest = r.versions.at(-1);
  const na = { tone: "grey" as Tone, state: t("f4.na"), detail: "" };

  let issuer = na;
  let accreditation = "";
  let registration = "";
  let noAccreditation = "";
  if (trusted) {
    const onDay = r.issuerStatusOnDay;
    const today = r.issuerStatusToday;
    const verifiedOnDay = isVerified(onDay);
    const todayBad = today && !isVerified(today);
    issuer = {
      tone: verifiedOnDay ? (todayBad ? "amber" : "green") : "red",
      state: t(verifiedOnDay ? "f4.issuer.ok" : onDay ? "f4.issuer.bad" : "f4.issuer.none"),
      detail: [
        t("f4.issuer.d", { issuer: r.issuerName ?? "—", at: time(r.recordedAt) }),
        today && verificationStatus(today) !== verificationStatus(onDay ?? "") ? t("f4.issuer.today", { status: statusText(t, today) }) : "",
      ].filter(Boolean).join(" · "),
    };
    if (r.issuerNui) registration = t("school.registeredBusiness", { nui: r.issuerNui });
    if (r.issuerAccreditation) {
      const badge = r.issuerAccreditation;
      accreditation = t(hasExpired(badge.validUntil) ? "school.accreditationExpired" : "school.accreditation", badge);
    } else if (r.issuerNui && isVerified(today ?? onDay)) {
      noAccreditation = t("school.noAccreditation");
    }
  }

  let award = na;
  if (trusted && latest) {
    if (latest.status === "revoked")
      award = { tone: "red", state: t("f4.award.revoked"), detail: t("f4.award.revoked.d", { at: time(latest.recordedAt), reason: latest.reason || t("reason.none") }) };
    else if (r.expiresOn && hasExpired(r.expiresOn))
      award = { tone: "red", state: t("f4.award.expired"), detail: t("f4.award.expired.d", { date: day(r.expiresOn) }) };
    else if (r.versions.length > 1)
      award = { tone: "amber", state: t("f4.award.corrected"), detail: t("f4.award.corrected.d", { n: latest.n }) };
    else award = { tone: "green", state: t("f4.award.active"), detail: "" };
  }

  const fileKey = r.pdf === "no_match" && fileOther ? "other" : { match_latest: "latest", match_older: "older", no_match: "none", not_given: "unchecked" }[r.pdf];
  const file = !trusted ? na : {
    tone: ({ latest: "green", older: "amber", none: "red", other: "red", unchecked: "grey" } as const)[fileKey as "latest"],
    state: t(`f4.file.${fileKey}`),
    detail: r.pdf === "not_given" ? t("f4.file.hint") : "",
  };

  // A name that does not match is its own fact, never red: it would otherwise sit as an error next to a green record.
  const nm = !trusted ? na : {
    tone: ({ match: "green", mismatch: "amber", unchecked: "grey" } as const)[name],
    state: t(`f4.name.${name}`),
    detail: name === "unchecked" && nameInput ? t("f4.name.hint") : "",
  };

  const red = isRed(r); // a red verdict shows no green sub-result: true facts stay, but in grey
  const calm = <T extends { tone: Tone }>(x: T): T => (red && x.tone === "green" ? { ...x, tone: "grey" as Tone } : x);
  const rows = [
    { id: "issuer", icon: <Building2 size={16} aria-hidden />, ...issuer },
    { id: "award", icon: <ShieldCheck size={16} aria-hidden />, ...award },
    { id: "file", icon: <FileCheck2 size={16} aria-hidden />, ...file },
    { id: "name", icon: <UserCheck size={16} aria-hidden />, ...nm },
    ...(r.signature ? [{ id: "sig", icon: <PenLine size={16} aria-hidden />, ...(signatureFact(r, t) ?? na) }] : []),
  ];
  const shown = rows.map((x) => calm(x));
  return (
    <section className="vr-card" data-testid="four-facts">
      <h2><ListChecks size={18} aria-hidden /> {t("f4.title")}</h2>
      <ul className="vr-f4">
        {shown.map((x) => (
          <li key={x.id} data-fact={x.id} data-tone={x.tone}>
            <span className="vr-f4-label">{x.icon}{t(`f4.${x.id}`)}</span>
            <span className={`vr-badge ${x.tone}`}>{x.state}</span>
            {x.detail && <small>{x.detail}</small>}
            {x.id === "issuer" && <>
              {registration && <small>{registration}</small>}
              {accreditation && <span className="vr-badge grey">{accreditation}</span>}
              {noAccreditation && <small>{noAccreditation}</small>}
            </>}
          </li>
        ))}
      </ul>
    </section>
  );
}
