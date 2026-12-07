# Reflection, 7 Dec 2026: everything we looked at, in one page

> 6 days left (submission Sun 13 Dec, 23:59 CET). Nothing locked, no code, Registry not tested yet, no letter of interest.
> Raw research notes (with sources and ✅/⚠️/❓ marks): [docs/research/](research/). Ranked ideas: [TOP-5.md](TOP-5.md).

## 1. The rules we are judged by (from the official brief)

- **70%:** does it work, use the Registry API properly, and match the report?
- **30%:** is there a real user and buyer, and a way to reach them?
- Report (4 pages) + repo + 2-min video. Without all three and the Registry integration, no score.
- One challenge per team. Prizes are per challenge, so the track choice matters.
- **C3's own words:** "IT companies: corporates, startups and SMEs. Security records nobody can quietly change. Build a PoC that uses the Compellio Registry API to **strengthen a security process**, for example proving the integrity of software, data, logs or documents, or tracking assets and access in a tamper-evident way. [...] show a **concrete threat or trust problem**. You can also use Compellio's BCBCTI tool."

## 2. Is each idea really C3 (cybersecurity)?

| Idea | Security process? | Threat it stops | C3 fit |
|---|---|---|---|
| OraZero | Incident response + legal reporting | Rewriting when you knew / what you reported | **Strong** (logs, BCBCTI) |
| Numërimi | Integrity of election data | Count sheets changed between stages | **Arguable**: integrity of data, but the user is the election commission, not an IT company |
| Banesa në plan | No: it's a sales/contract record | Double sale, missing papers | **Weak**: closer to a property or product record |
| Konkursi i Vulosur | No: an HR process | List or ranking changed after closing | **Weak** |
| Kilometrazhi | No: it's C2 (product passport for cars) | Odometer rollback | C2, not C3 |

**Honest answer:** only OraZero is clearly C3. Numërimi can be argued as "data integrity", but it's a stretch for a track labelled "IT companies".

## 3. What we learned

- **Market:** blockchain pays where a law forces proof (deadlines, audits), not where it's "nice to have".
- **Competitors (public repos):** C1 has 5, C2 3, C3 2. Nobody has an incident clock or uses BCBCTI as an alarm source.
- **Registry quirks:** no timestamp field (use block time, "sealed no later than"); search is exact text only; an update can return OK even if the chain write failed (re-read the chain). Each step = a new version, which fits "history that matters".
- **Kosovo laws checked:** CBK 4 h / 72 h / 30 days; data-breach notice 72 h for every organisation (Law 06/L-082 Art 33); essential services 24 h (Law 08/L-173 Art 6); EU CRA, NIS2, GDPR live.
- **What the state already solves:** property certificates on e-Kosova (since 2022, free); accreditation check (Accreditation Agency); eID + wallet (since 3 Nov 2026).

## 4. The idea journey

| Idea | Verdict | Why |
|---|---|---|
| OraZero | **Lead** | Clear C3, laws with deadlines, nobody offers an outside-checkable clock, uses BCBCTI |
| Numërimi | Strong WOW | Dec 2025 recount, 109 detained; C3 fit is arguable |
| Banesa në plan | Backup, weak C3 | 147 use certificates for 1,601 permits; not a security process |
| Kilometrazhi | Doubtful (C2) | Thin Kosovo evidence, EU database only a proposal |
| Konkursi i Vulosur | Doubtful | Real case, but the people who rig it won't adopt it |
| Gjurma e Pronës | Bench | The state already verifies certificates on e-Kosova |
| Ura | Bench | C1 crowded, market narrows to nurses |
| Pamja | Bench | No law, no clear buyer |
| Origjinali, Mandati, Kush e pa?, Dosja e Dëmit | Removed | Removed by the team lead |

## 5. Questions to settle before locking

1. **Track fit first:** do we stay in C3? If yes, OraZero is the only clean fit. Numërimi needs a strong "data-integrity" framing.
2. **Can we explain OraZero in 10 seconds?** Draft: "A black box for cyber incidents: it proves when you knew and what you reported, under every law, and nobody can rewrite it."
3. **Who do we ask this week?** One expert opinion is enough for the 30% (e.g. a network engineer at an essential-service operator; the Banking Association's cyber committee; an IT exporter facing the CRA).
4. **Day-1 test:** run the Registry locally (Docker needs the team lead's OK) and seal 3 versions. If that works, we build.
