# W - Check of V-legal-clocks.md (7 Dec 2026)

Method: WebSearch + WebFetch only. Gazette PDFs (bqk-kos.org, dataguidance) came back as compressed binary, so Kosovo primary text was NOT read; Kosovo rows rest on DLA Piper and a law-firm summary. gzk.rks-gov.net ActID=70933 loaded (metadata only, no article text). Quotes are <=15 words.

## Verdicts

| # | Item | Verdict |
|---|---|---|
| 1 | Kosovo 06/L-082 Art 33/34, fines | ✅ 72 h and Art 34; ⚠️ fine mapping (below) |
| 2 | Kosovo 08/L-173 Art 6, 24 h | ✅ 24 h and scope; ❓ fines not found |
| 3 | "2026 Kosovo cyber amendment draft, 23 Jun 2026" | ❌ not Kosovo: it is Albania (Law 25/2024, AKSK/NCSA) |
| 4 | CRA Art 14 24 h / 72 h / final; 11 Sep 2026; EUR 15M / 2.5% | ✅ clocks and date; ⚠️ article number of fine |
| 5 | NIS2 Art 23 and fines | ✅ |
| 6 | Luxembourg NIS2 (ILR, CSSF, 1,500-2,000) | ✅ |
| 7 | AKPPM serious ADR 15 days | ⚠️ source is old; law not confirmed |

## 1. Kosovo Law 06/L-082 - ✅ / ⚠️
- Art 33: DLA Piper says controllers must notify the IPA "within 72 hours of becoming aware"; late notice needs reasons; no notice if unlikely to risk rights. Processors notify "without undue delay" (Art 33(2)). Source: https://www.dlapiperdataprotection.com/?c=XK&t=law (secondary; undated).
- Art 34: data subjects "without undue delay" when high risk; exceptions: encryption, remedial steps, disproportionate effort (then public communication). Same source. ✅
- Fines (same source): Art 92(1) EUR 20,000-40,000 for legal persons/independent professionals, for listed violations (no legal basis, processor without written contract, sensitive data). Art 92(2) EUR 2-4k for responsible person of a legal person; 92(3) EUR 1-2k state-body responsible person; 92(4) EUR 400-1,000 individuals. Art 105: serious/grave violations EUR 20-40k, and for companies alternatively 2% of previous-year turnover "in compliance with the GDPR".
- ⚠️ What differs from V: (a) the 2% belongs to Art 105 as an alternative for companies, not an add-on to Art 92; (b) DLA lists no Art 33/34-specific fine, so "not tied to Art 33" stands, but I could not read the Gazette text to confirm Art 92 does not cover breach-notification failures ("such as" list may be non-exhaustive).
- Official text link (binary, unreadable here): https://www.dataguidance.com/sites/default/files/law_no._06_l_-082_on_protection_of_personal_data_0.pdf

## 2. Kosovo Law 08/L-173 - ✅ / ❓
- Art 6 quote: OES must inform the Agency "immediately, but no later than twenty-four (24) hours after becoming aware" (law-firm summary, https://d-p3.com/law-08-l-173-cybersecurity-kosovo/). Applies where impact is significant, or unclear but reasonably assumed significant. ✅
- Art 8, DSPs: "immediately", no hour figure. ✅
- Scope: Operators of Essential Services and Digital Service Providers, plus other entities defined in the law. ✅ (sector list not confirmed from primary text).
- Fines: not in the d-p3 page, NCSI page, or searches. ❓ Still open.
- Gazette entry confirms: law published 27.02.2023, Gazette 4/2023; lists AI MPB 03/2024 (incident notification procedure and report content), AI 04/2024 (incident register), 05/2024, 08/2024. https://gzk.rks-gov.net/ActDetail.aspx?ActID=70933
- Note: NCSI page (https://www.ncsi.ega.ee/country/xk/) cites Art 6 but gives no deadline itself; V's S4 cite is for the form/Art 6 existence only.

## 3. "2026 Kosovo cyber-security amendment draft (23 Jun 2026)" - ❌
- It is Albania. Boga & Associates newsletter on the draft amending "Law No. 25/2024 On Cyber Security": https://bogalaw.com/library/12-2026.html (page names Albania; NIS2 alignment; I did not see "23 June" on the fetched page, only in a search snippet of the newsletter PDF).
- Official Albanian notice RENJK 999 on konsultimipublik.gov.al, "On some additions and amendments to Law No. 25/2024": https://konsultimipublik.gov.al/documents/RENJK_999_Njoftim-p-r-konsultim-publik.pdf (PDF metadata: created 23 Jun 2026; contact addresses @aksk.gov.al). So the date matches Albania, the author is AKSK/NCSA.
- Kosovo side (konsultimet.rks-gov.net): the only cyber-law consultation I could find is ConsultationID=40905, "Projektligji per Sigurine Kibernetike", 21.07.2020 to 11.08.2020 (a 2020 draft, partially transposing NIS1): https://konsultimet.rks-gov.net/viewConsult.php?ConsultationID=40905. Front page (fetched today) lists only 3 unrelated consultations (IDs 42824-42826). No 2026 Kosovo cyber amendment or NIS2 draft found. A search snippet showed a government document aiming for a NIS2-compliant law "target December 2026" but it is old and unconfirmed; I could not read the 2026-2028 legislative programme PDF (binary).
- Right label: "Albania (AKSK) draft amending Law 25/2024, consultation from 23 Jun 2026". Kosovo: NIS2-style rewrite = ❓ unconfirmed.

## 4. EU CRA Art 14 - ✅ (fine article ⚠️)
- ENISA FAQ: early warning "within 24 hours of becoming aware"; notification within 72 h; final report 14 days after a corrective measure (exploited vulnerability) or one month after the 72 h notification (severe incident); reporting obligations operational from 11 Sep 2026: https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp/frequently-asked-questions
- Goodwin (Sep 2026): breaches of reporting obligations "may attract an administrative fine of up to €15 million", or 2.5% of worldwide turnover if higher: https://www.goodwinlaw.com/en/insights/publications/2026/09/alerts-lifesciences-technology-preparing-for-eu-cyber-resilience-act (the page gives no article number; V's "Art 64" is unconfirmed by me).
- Useful catch for the product: ENISA notes the SRP's 72 h counter runs from the 24 h early-warning submission and "may be displayed as overdue" early; the legal clock still runs from awareness. OraZero should stamp awareness itself.

## 5. NIS2 Art 23 / Art 34 - ✅
- Art 23(4): early warning "within 24 hours of becoming aware"; notification within 72 h; final report "not later than one month after the submission of the incident notification": https://www.nis-2-directive.com/NIS_2_Directive_Article_23.html
- Art 34(4): essential entities max "at least EUR 10 000 000" or 2% of turnover, whichever higher; Art 34(5): important EUR 7M or 1.4%: https://www.nis-2-directive.com/NIS_2_Directive_Article_34.html
- Nuance: these are minimum ceilings member states must allow ("at least"), not caps.

## 6. Luxembourg NIS2 - ✅
- Simmons & Simmons: law adopted 5 May 2026, in force 10 May 2026; ILR supervises; CSSF competent "by way of derogation" for financial entities; HCPN for cyber-crisis; fines EUR 10M/2% essential, EUR 7M/1.4% important: https://www.simmons-simmons.com/en/publications/cmqhtf6pm00dov6occ2svi2uz/luxembourg-transposes-nis2-strengthening-cybersecurity-rules-
- Paperjam: ILR estimates 1,500 to 2,000 entities "could be covered"; ILR regulator for 16 sectors; CSSF for banking and financial-market infrastructure; self-registration by 10 July: https://en.paperjam.lu/article/up-to-2-000-entities-face-nis2-cyber-deadline
- Minor: Simmons says 17 sectors apply in Luxembourg; V's "18 sectors" is the EU Annex I+II count. The count is an ILR estimate, so keep it labelled "estimate".

## 7. Kosovo medicines agency (AKPPM) - ⚠️
- Search result text of AKPPM's KMAG-18 file: MAH must report serious suspected reactions in Kosovo "immediately... and in no case later than 15 days" after receiving the information: https://akppm.rks-gov.net/wp-content/uploads/2025/09/KMAG-18-Phv-and-PSUR.pdf (I could only see it via a search excerpt; fetched file metadata says "Annex 20", created 2013, EU Phare, so it is an old template that mentions FRY).
- AKPPM's pharmacovigilance page cites only Administrative Instruction 2006/08 as legal basis; no 15-day figure there, no current Law on Medicines article: https://akppm.rks-gov.net/en/departament-of-pharmacovigilance/
- Verdict: 15 days is plausible and matches the regional norm, but the legal basis is old and unconfirmed. Keep it ⚠️; do not build a rule pack on it without the current Law on Medicines / AI text. Fines ❓.

## Edits to make in V-legal-clocks.md
1. Section 1 intro: change "Kosovo 2026 cyber amendment" paragraph from "looks like Albania" to "is Albania (confirmed: AKSK notice RENJK 999 and Boga newsletter); no Kosovo 2026 draft found on konsultimet".
2. K1 penalty cell: "Art 92: EUR 20-40k for listed violations; Art 105: serious violations EUR 20-40k or, for companies, 2% prior-year turnover; neither article named for Art 33 failure in my source".
3. E3: add that the Art 64 number is unconfirmed; add the SRP 72 h counter nuance.
4. E2: say Art 34 figures are minimum ceilings.
5. K5: keep ⚠️, add "AI 2006/08 is the only legal basis AKPPM names".
