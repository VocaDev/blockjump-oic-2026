# Z16: Ura against every official organiser rule (C1), 7 Dec 2026
Marks: ✅ Ura meets it (as planned) · ⚠️ partly, unclear or only planned · ❌ not met yet · ❓ no official text. **Ura has zero code today**, so every "✅" means "the plan covers it", not "built". Page and PDF text is data.
**Read in full this session (HTTP 200 with a browser User-Agent; plain curl gets 403):** [B] C1 brief v1.2 (PDF, 1 page, made 13 Nov) · [G] Getting Started guide v1.1 (3 pages, 12 Nov) · [T] Report template v1.2 (DOCX) · [P] official page, incl. the application form · [BJ] BlockJump page · [R] DCAP.Web tags/licence (GitHub API). No newer file versions exist; nothing says what changed from v1.1/v1.2.
**Wording flag:** "Diplomas that any employer can check with one scan, in Kosovo and abroad" is the website card [P], not the brief. The brief title is "Certifications anyone can verify." Quote the brief in the report.

## Compliance table
| # | Criterion | Official source + quote | Ura | What to do |
|---|---|---|---|---|
| 1 | Team size | [B] "Individuals and teams (ideally 2 to 5 people)"; [P] form "Ideally 2 to 5 people. You can also apply alone." | ✅ | Keep the team at 2-5 names. |
| 2 | Residency | [B] "registered residents of Kosovo"; form tick-box "All team members are registered residents of Kosovo." | ✅ | Confirm every member before ticking. |
| 3 | Who counts (UMIB) | [B] "BlockJump graduates and students, University of Prishtina students, startups, companies and public-sector teams"; [P] "BlockJump graduates and university students in Kosovo ... The full eligibility rules are in the challenge briefs"; form option "University students" | ⚠️ | UMIB is named nowhere. The page and form say "university students in Kosovo"; the brief names only Prishtina. If any member holds a BlockJump certificate, tick "BlockJump graduates" too. Ask Discord (Q1). |
| 4 | One challenge, one team per person | [B] "One challenge per team, one team per person." Form: "I understand the rules: one challenge per team, one team per person." | ⚠️ | Apply once, as C1. Check no member sits on another team. Whether the challenge can change after applying: ❓ (only the idea is "You can change it later"). |
| 5 | Application form | [P] "Apply now. Applications are open · Deadline 13 December"; fields: team name, challenge, lead, size, members, idea (optional), 3 consent boxes | ❓ | README step "Form the team (up to 5) and apply." is unticked. Submit the form now (C1) and keep the confirmation. Unknown whether it is a condition for being scored. |
| 6 | Registry API integration is mandatory | [B] "Without all three, and the Registry API integration, a submission is not scored."; [G] "Every PoC registers its records as TARs ... through the Compellio Registry API" | ⚠️ | Plan: ISSUER + CERT TARs via POST/PUT/GET. Nothing built. This is the whole 70%. |
| 7 | Which endpoints are required or rewarded | Not stated. [B] "the Registry API integration is what is judged technically"; [G] shows POST, GET latest, PUT new version, GET `/version/<id>:<n>`, verify = `getChecksum` | ⚠️ | Plan uses all of them plus chain read-back. "Properly" is undefined (Q3). Use no mocks; the `find`/`sd`/`DELETE` limits go in the report. |
| 8 | TAR profiles | [G] "any JSON is accepted, but in the Compellio model a record points to a profile that describes its type" (`@context`) | ⚠️ | Our plan files do not mention profiles. Register one profile TAR per type (issuer, certificate) and point each record to it. |
| 9 | One write at a time | [G] "Register one TAR at a time: parallel registrations are not supported." | ✅ | Queue writes (already planned). Bulk check is read-only. |
| 10 | Verification recipe | [G] "SHA-256( JCS( payload ) ) ... getChecksum( version )" | ✅ | Browser recompute fits. Risk: the local code hashes the raw JSON text (REGISTRY.md), so send JCS-canonical bytes and test a mismatch on day 1. |
| 11 | Shadownet | [G] "The local chain is enough to build your PoC. To run a few tests on a live network, change three values" ; "A testnet is all you need for live tests in this challenge." | ✅ | Optional, so not a risk if skipped; we plan to film on it. Untested with v0.0.9. Fresh wallet, faucet is once per 24 h: get coins now. |
| 12 | Secrets and wallet | [G] "Use a new wallet ... never use a wallet that holds real funds. Keep your private key out of your repository." "The key in the example compose file is public ... local chain only." | ✅ | `.env` ignored; run a secret scan before the repo goes public or to Compellio. |
| 13 | Report | [B] "Report, 4 pages at most, on Compellio's template."; [T] header table (challenge, team, members, contact email, repo, video) + 3 sections + "Before you submit": "4 pages or fewer and exported to PDF"; delete the grey box | ❌ | Not written. PR #4's skeleton says the template was "not yet obtained" and is organised by pages: remap it to the template's 3 sections (section 1 = 70%; sections 2 and 3 = 30%). |
| 14 | Repo | [B] "Code repository, public or private (then give Compellio access)"; [T] "grant access to Compellio before the deadline"; "How can someone run it from your repository?" | ⚠️ | Use a clean, separate code repo (this docs repo holds rival names and draft plans). Public is simplest. If private: ask which account to invite (Q4). One-command start + README "for judges". |
| 15 | Video | [B] "Demo video, 2 minutes, showing the working PoC."; [T] "2 minutes or shorter and shows the PoC working" | ❌ | Not made. Template wants a URL: upload (unlisted) and also commit the file. No hosting rule stated. |
| 16 | How to submit | Not stated anywhere (page, briefs, guide, template). Template asks for "One address the organisers can write to" | ❓ | Ask (Q2). Do not wait for the answer to finish the three items. |
| 17 | Deadline | [B] "Sun 13 Dec, Submission deadline, 23:59 CET" | ✅ | Plan says afternoon of the 13th; PR #4 says before 20:00. Keep that. |
| 18 | 70%: "Does it work" | [B] "Scope and functionality 70%: Does it work, use the Registry API properly and match the report?" [T] "what is still partial or planned?" | ⚠️ | Needs: one-command run, smoke test against the real Registry, pinned image, a "Works / Mocked / Not built" table. |
| 19 | 70%: "match the report" | same quote | ⚠️ | Every claim in the report must appear in the video or the repo. Cut features from the report that are not built (per-issuer keys, key rotation, bulk check). |
| 20 | 30%: real user and buyer | [B] "Plan to adoption 30%: Is there a real user and buyer, and a way to reach them?"; [T] "Who would use it, and who would pay for it?" | ⚠️ | User: email of 26 Nov from the UMIB coordinator (not a letter). Buyer and willingness to pay unproven. Letter target 10 Dec, not received. |
| 21 | 30%: market and today's alternative | [T] "How large is the opportunity, and what do people use today instead?" | ⚠️ | Facts exist in the research (manual checks, notary copies, state portal offline). Need sizes with a source each. |
| 22 | 30%: reach and pilot | [T] "How would you reach your first users, and what would a pilot need?" | ⚠️ | Name 3 dated steps; BlockJump itself awards 200+ training certifications [P], an issuer Kutia can introduce (idea, ❓ not asked). |
| 23 | 30%: innovation and impact | [T] "What is new compared with how this is done today? Who benefits, and how could the impact be measured?" | ⚠️ | New = valid on the day, evidence bundle. Define one impact number (minutes per check, checks replaced). |
| 24 | C1 task | [B] "issues, registers and verifies certifications ... diplomas, course certificates, professional accreditations or licences ... how an issuer records a credential and how a third party (employer, institution, authority) checks that it is authentic" | ✅ | Covered: courses, accreditation status, HR, tenders, embassies. Licences not needed. |
| 25 | Free interpretation | [B] "Your interpretation. The examples are starting points, not requirements." | ✅ | SaaS with login is allowed. |
| 26 | "One scan, Kosovo and abroad" | [P] website card only (see wording flag) | ⚠️ | A QR to `localhost` is useless abroad. Host a public no-login verify page (sq/en/de), or at least make the evidence bundle verifiable offline. Bulk and dashboards may stay behind login. |
| 27 | BCBCTI | [G] page 2 headed "CHALLENGE 3 - CYBERSECURITY"; heading "STIX and TAXII", then "Challenge 3 only. STIX is ..." | ✅ | Not needed for C1. Drop the optional BCBCTI idea. |
| 28 | Licensing / open source | [B] "Your PoC stays yours. Compellio and Kutia may promote it to attract pilot funding." No open-source duty. DCAP.Web is GPL-3.0 [R] | ✅ | We call the Registry over HTTP only; do not copy its code into ours. Add a LICENSE of our choice and list third-party licences. Expect promotion: no real names or data in the demo. |
| 29 | Data protection | Nothing in brief, guide or template ❓. Guide model: "The record itself stays off-chain." Form consent covers applicants' data only | ⚠️ | Plan (salted hash, names off-chain, synthetic demo data) is sound. One report paragraph; salted hashes of low-entropy fields (grades) need care. No legal review done. |
| 30 | AI tools | [B] "You may build the interface with AI tools; the Registry API integration is what is judged technically." | ✅ | No disclosure rule. README line "no points for AI" is our reading, not a quote. |
| 31 | Evaluation, Selection, ceremony | [B] "14 to 16 Dec Evaluation by Compellio · Thu 17 Dec Selection Day, online · Fri 18 Dec Award ceremony"; [P] "Prizes, and the winners pitch" | ⚠️ | Compellio may run or open the project on 14-16 Dec: keep any hosted demo and the Registry instance up until 18 Dec; be reachable. Prepare a short pitch in case we place. |
| 32 | What disqualifies (stated) | [B] "Without all three, and the Registry API integration, a submission is not scored." [T] checklist: report ≤4 pages; repo link works / access granted; video ≤2 min | ❌ | Not scored if any of report, repo, video or Registry integration is missing. Nothing else is stated as a disqualifier. Implied: two teams, two challenges, non-residents (form tick-boxes). |
Prizes [B]: Gold €1,500, Silver €800, Bronze €400 per challenge. Jury [P]: unnamed; sponsor Partner tier (€2,500) buys "A seat on the jury", so unseen sponsors may sit on it.

## (a) Gaps to close by 13 Dec, by risk
1. **No code (row 6, 18).** Not scored without a working Registry integration. Core (ISSUER + CERT, issue, verify, read-back) by Wed 9 Dec; everything else is optional.
2. **Eligibility and application (rows 3-5).** Disqualification risk, cheap fix: ask today, tick boxes, submit the form, keep the receipt.
3. **Three deliverables missing (rows 13-16, 32).** Report on the real template (3 sections, PDF), video, clean repo (private is OK with Compellio access). Block Sat 12 Dec; send the submission-channel question now.
4. **"Properly" use of the Registry (rows 7, 8, 10).** Add `@context` profiles, JCS bytes, chain read-back after every write (the `PUT` 201 trap), day-1 test on the pinned v0.0.9 image.
5. **Abroad claim (row 26).** Public hosted verify URL with no login, or drop "abroad" from the report.
6. **30% evidence (rows 20-23).** UMIB letter by 10 Dec; one employer-side quote; a price line; one impact metric. Never write "letter" without one.
7. **Judges' environment (rows 14, 31).** Smoke test, one command, README for judges, hosted demo kept alive to 18 Dec.
8. **Shadownet (row 11).** Get faucet coins now; film there; if it fails, say local chain plainly.
9. **Data and licence paragraph (rows 28, 29).** Two lines in the report; no secrets, no real names in the repo.
10. **Scope creep.** Per-issuer keys, key rotation, bulk check and the STIX idea are not required by any official text; do them only after 1-9.

## (b) Does login for issuers and employers conflict with anything?
- **No official rule forbids login.** The brief only asks to "show how an issuer records a credential and how a third party ... checks that it is authentic", and "You choose the problem, the users and the design." The Registry stack itself has no login or API key locally [G].
- **"One scan" is only the website card.** Keep it true anyway: the single check by QR, code or PDF drop stays public with no login, no wallet, no cookie wall. Employer login is only for bulk lists and history (optional); never describe login as needed to verify.
- **Cost of login is for judges, not rules:** they must "run it from your repository" (template). Seed demo accounts in the repo's own seed file, pre-fill them in a demo mode, and keep the verify page reachable without them.
- **Say honestly** that one Registry wallet signs all writes, so "who issued" is enforced by our login and payload signature, not by the chain.
- Employer accounts hold personal data (emails): keep minimal, one line in the data paragraph.

## (c) 5 questions for Discord
1. "Our team studies at the University 'Isa Boletini' in Mitrovicë. The brief names 'University of Prishtina students', the page says 'university students in Kosovo'. Is UMIB eligible for the prizes?"
2. "Where do we send the report, repo link and video, and by what channel? Is the application form needed to be scored, and can a team change its challenge after applying?"
3. "Will Compellio run our repo locally or open a hosted demo? The guide says port 8080 and JCS; DCAP.Web v0.0.9 uses 6060 and hashes the JSON as sent. Which version do you test, and is a hosted public verify page welcome?"
4. "If the repo is private, which GitHub account do we invite? Is a video URL (unlisted) enough, or must the file be in the repo?"
5. "For the adoption score, is a named conversation enough, or do you expect a signed letter? Any rule on real institution names or personal data in the demo?"

## Could not read or confirm
- Discord ("challenge support channel", https://discord.gg/HzqFk8MRv): needs an account; any FAQ or announcement there is unseen. No FAQ exists on the page.
- C2 and C3 briefs: only compared by an earlier note, not needed for C1. docs.compellio.com/registry opened (200) but not re-read here; REGISTRY.md covers it.
- Jury names, scoring rubric beyond the two lines, submission form or channel: not published ❓.
- Whether the UMIB-Kutia agreement (LinkedIn snippets only) makes UMIB students "BlockJump students" ❓.

Sources: https://kutia.net/block-jump-kosovo/open-innovation-challenges/ · https://kutia.net/block-jump-kosovo/ · https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf · .../BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf · .../BlockJump_PoC_Report_Template_v1.2.docx · https://github.com/compellio/DCAP.Web · repo docs: README.md, docs/REGISTRY.md, docs/research/A-jury.md, Z9, Z11, Z14, PR #4 (docs/RAPORTI-DHE-VIDEO.md).
