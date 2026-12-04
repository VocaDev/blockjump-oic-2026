# BlockJump Open Innovation Challenges 2026

**Status: Lead idea: Ura, the certificate bridge (C1). Not locked yet. Shortlist: docs/PROMISING-IDEAS.md.**

Have an idea? Add a row to docs/ALL-IDEAS.md (status ⚪).

## What it is

BlockJump Open Innovation Challenges 2026 is a competition run by Kutia and Compellio for BlockJump graduates and university students in Kosovo. Teams build a working proof of concept on the Compellio Registry (a blockchain-anchored record store) and show a real user and a real buyer.

Official page: [kutia.net/block-jump-kosovo/open-innovation-challenges](https://kutia.net/block-jump-kosovo/open-innovation-challenges)

## The 3 challenges

| # | Challenge | Official line | Sector label |
|---|---|---|---|
| C1 | Verifiable digital diplomas | "Diplomas that any employer can check with one scan, in Kosovo and abroad." Also covers course certificates, accreditations, licences. | Public sector and academia |
| C2 | Digital product passport | "A digital record of a product's materials, origin and certificates, verifiable with one scan." | Industry |
| C3 | Cybersecurity | "Proving the integrity of software, data, logs or documents, and tracking assets and access in a tamper-evident way." | IT companies |

Briefs: [C1](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf) · [C2](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf) · [C3](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_3_-_Cybersecurity_v1.2.pdf)

Best option per challenge so far (details in [docs/PROMISING-IDEAS.md](docs/PROMISING-IDEAS.md) and [docs/RESEARCH.md](docs/RESEARCH.md)):

- **C1:** Ura, the certificate bridge (issuers register checked certificates; verifiers check them free).
- **C2:** Pastër (fresh-milk passport).
- **C3:** Publiko (private, tamper-evident results lists). Second: Zarfi (sealed exam papers).

## Rules for all three

- **Deadline:** Sunday **13 Dec 2026, 23:59 CET**. Evaluation 14-16 Dec, Selection Day (online) 17 Dec, ceremony 18 Dec.
- **Deliverables (all three, or no score):**
  1. Report, max 4 pages, Compellio template.
  2. Code repo (public, or private with access for Compellio).
  3. 2-minute demo video.
- **Judging:**
  - **70%**: does it work, use the Registry API properly and match the report?
  - **30%**: real user and buyer, and a way to reach them.
  - No pitch score; AI earns nothing by itself.
- **Prizes per challenge:** EUR 1,500 / 800 / 400. One challenge per team (asked on the application form).
- **Team:** 2-5 people (or solo), Kosovo residents. The official page says "BlockJump graduates and university students in Kosovo"; the briefs name only "University of Prishtina students". Ask in Discord if in doubt.
- **Technical rule:** every PoC registers its records as TARs through the Compellio Registry API. See [docs/REGISTRY.md](docs/REGISTRY.md).

## How we decide

- Lead idea: Ura (C1). Decide this weekend (29-30 Nov); the steps are in [docs/PROMISING-IDEAS.md](docs/PROMISING-IDEAS.md#how-we-decide).

## Open next steps

- [ ] Pick the challenge and the idea.
- [ ] Ask in Discord: is UMIB eligible? Do judges test the local or the hosted Registry? Can a team change challenge after applying? May we reuse earlier hackathon code?
- [ ] Day-1 Registry test (find, sd, DELETE, checksum, Shadownet, second key). See [docs/REGISTRY.md](docs/REGISTRY.md).
- [ ] Form the team (up to 5) and apply.
- [ ] Send letter-of-interest asks by Fri 27 Nov.

## Contents

| Doc | What is in it |
|---|---|
| [docs/IDEA-1-CERTIFICATE-SAAS.md](docs/IDEA-1-CERTIFICATE-SAAS.md) | The lead idea card: problem, product, Registry use, demo, limits |
| [docs/LANDSCAPE.md](docs/LANDSCAPE.md) | How certificates are protected in Kosovo and abroad, competitor prices, fraud stories |
| [docs/ALL-IDEAS.md](docs/ALL-IDEAS.md) | Every idea raised, one row each, with status (⚪ new · 🟢 promising · 🔴 dropped) |
| [docs/PROMISING-IDEAS.md](docs/PROMISING-IDEAS.md) | The shortlist of 4 ideas with full cards, and how we decide |
| [docs/REGISTRY.md](docs/REGISTRY.md) | What we must use: local Registry, endpoints, verification, Shadownet, BCBCTI, local-vs-docs gaps |
| [docs/RESEARCH.md](docs/RESEARCH.md) | Full research per track, with sources and scores |
| [docs/ORAZERO.md](docs/ORAZERO.md) | The OraZero plan (C3, bank incident clock) |
| [docs/ANALIZA-TRINGA.md](docs/ANALIZA-TRINGA.md) | Tringa's review of everyone's work, her pick (Ura), a new idea (Bilanci Një), her role and a 9-day plan (Albanian) |
| [docs/TRI-MEGA-IDE.md](docs/TRI-MEGA-IDE.md) | Three new researched ideas, one per challenge: Dosja e Gjallë e Kandidatit (C1), SpecPass (C2), Gjurma e Pronës (C3), with sources, demo and build plan (Albanian). Notes: docs/mega-ide-notes/ |

Marks used in all docs: ✅ source page or file was read. ⚠️ search summary only. ❓ not confirmed. Fraud cases are allegations unless stated.
