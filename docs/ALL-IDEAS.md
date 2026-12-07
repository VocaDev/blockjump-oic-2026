# All ideas

Every idea the team has raised, in one table. Shortlist with full cards: [PROMISING-IDEAS.md](PROMISING-IDEAS.md). Research: [RESEARCH.md](RESEARCH.md).

> **How it works**
>
> 1. Anyone adds an idea as a **new row** at the bottom (status ⚪ new).
> 2. The team discusses it.
> 3. Promising ideas get 🟢 and a full card in [PROMISING-IDEAS.md](PROMISING-IDEAS.md).
> 4. Dropped ideas get 🔴 plus a one-line reason. **Never delete rows.**

Status: ⚪ new or maybe · 🟢 promising · 🔴 dropped.

| # | Idea | Challenge | One line | Status |
|---|---|---|---|---|
| 1 | Ura (certificate bridge, ex Certificate SaaS) | C1 | Portal with two sides: issuers register certificates after the portal checks them; verifiers scan or bulk-check for free (valid, forged, revoked, backdated). Add-ons: German pack, CPD for health chambers. | 🟢 |
| 2 | Publiko | C3 | Private, tamper-evident results lists: each student finds their row with a private code; silent edits show as new versions. | ⚪ off shortlist 5 Dec |
| 3 | Zarfi | C3 | Sealed exam papers with signed handovers and per-copy variant IDs, so a leaked photo points to the copy. | ⚪ off shortlist 5 Dec |
| 4 | Pastër | C2 | Fresh-milk passport: litres from farms vs litres needed for the output. Teammate review recommends it first (PR #1). | ⚪ off shortlist 5 Dec |
| 5 | NotaGjurmë | C3 | Signed grade history: every grade and later change is a version; the nightly check flags database edits. Removed from the shortlist by the team lead, 29 Nov; could be Publiko phase 2. | ⚪ |
| 6 | StafiKyç | C1 | In tenders the engineer signs that he works for this bidder; past clients sign references. Removed from the shortlist by the team lead, 29 Nov; could become Ura's tender mode. | ⚪ |
| 7 | Tender file check | C1 | Committee scans each document in a bid and sees if it was valid on the deadline date. Combines Ura + CertPass + StafiKyç. Added by a teammate (PR #1) as the backup to Pastër; not scored yet, so ⚪. | ⚪ |
| 8 | OraZero | C3 | Incident clock for financial firms: the Central Bank checks its 4-hour reporting rule itself. Plan in [ORAZERO.md](ORAZERO.md). | 🟢 Top 3 (5 Dec) |
| 9 | CertPass | C2 | Product passport whose test certificates come from the certifier's own record; "valid on shipping day?" is answered. | ⚪ |
| 10 | Trungu | C2 | Timber passport for the EU deforestation rule; real law, but wood is only €5M of Kosovo's EU exports. | ⚪ |
| 11 | ReleaseSeal | C3 | Release evidence and flaw clock for software exporters; Rekor already does the core. | ⚪ |
| 12 | AccessTrail | C3 | Sealed access grants and hourly log fingerprints for IT exporters; no local abuse case, overlaps OraZero. | ⚪ |
| 13 | ArkivSeal | C3 | Freeze archive boxes so "old" forged documents can't appear later; buyer is the government. | 🟢 now Gjurma e Pronës (teammate, PR #3) |
| 14 | KutiaZezë | C3 | "Black box" for server and admin logs, anchored every 10-60 minutes; judges may say standard log tools suffice. | ⚪ |
| 15 | Gati | C1 | Germany-ready nurse dossier from three issuers; real route but needs three issuers to join. | ⚪ |
| 16 | Plain UMIB diploma checker | C1 | Dropped: a copy of what the university's own system already does (the upgrade lives in Ura, #1). | 🔴 |
| 17 | TezaLog | C1 | Dropped: a bought thesis is false from version 1, so the clock doesn't catch it. | 🔴 |
| 18 | FitSeal | C1 | Dropped: can't prove the person was present. | 🔴 |
| 19 | Kaska | C1 | Dropped: backdating of training certificates is unproven. | 🔴 |
| 20 | BugNotary | C3 | Dropped: no payer. | 🔴 |
| 21 | Election tally seal | C3 | Dropped: the cheaters make the first record, so sealing it freezes the false number. | 🔴 |
| 22 | Used-car mileage passport | C2 | Dropped: cars arrive already clocked, so the first local reading can be fake. | 🔴 |
| 23 | CBAM steel | C2 | Dropped: out of scope. | 🔴 |
| 24 | BanderolPass | C2 | Dropped: the state owns the medicine strips and plans its own tracking, so "why blockchain" is weak. | 🔴 |
| 25 | Furniture passport | C2 | Dropped: the EU rules are years away. | 🔴 |
| 26 | Threat-sharing ledger | C3 | Dropped: banks already use MISP, and there is little of our own work to show. | 🔴 |
| 27 | SAGE Clock | C3 | Merged into OraZero: same product, weaker hook. | 🔴 |
| 28 | PentestProof | C3 | Merged into OraZero: has a rule hook but no abuse case. | 🔴 |
| 29 | Filigran ID | C2 | Dropped: weakest "why blockchain", small market. | 🔴 |
| 30 | Pranimi | C3 | Vendor and client co-sign the exact build tested and accepted; a swapped build turns red. | ⚪ honorable mention; buyers mostly abroad |
| 31 | Dosja e Dëmit | C3 | Each motor-insurance claim is a record; police report, assessment, two approvals and payment are signed versions. Hook: the Jan 2026 Kosovo Insurance Bureau case (insider embezzlement through fake compensation payments). Details in [RESEARCH-6-DEC.md](RESEARCH-6-DEC.md). | ⚪ closest new idea; a faked claim passes unless an outside party registers its own document |
| 32 | Mandati | C3 | Each AI agent gets a mandate record (approved model, tools, limits, approver) and its actions are sealed hourly. | ⚪ safer as an OraZero add-on |
| 33 | Alarmi | C3 | Banks, the Post and the Police post scam SMS senders and links as STIX records in BCBCTI; a public page says scam, official or unknown. | ⚪ weak; threat-sharing (#26) with a face |
| 34 | Pasqyra | C3 | A bank and each API partner seal the same hourly session fingerprints; a mismatch shows an edited log. | ⚪ weak; no Kosovo abuse case, close to AccessTrail (#12) |
| 35 | ThreatClock | C3 | Variant of OraZero (#8): BCBCTI is the alarm source, a STIX alert starts the 4-hour clock, no signed report in time turns red. Idea from Gemini. | ⚪ manager's recommended form of OraZero (6 Dec); not locked |
| 36 | TenderSeal | C3 | Sealed public-tender bid openings and scores. Idea from Gemini; overlaps Tender file check (#7). | ⚪ unverified |
| 37 | AuditPulse | C3 | Audit-office recommendations tracked against each municipality's 30-day action plan. Idea from Gemini. | ⚪ unverified |
| 38 | MediPass KS | C2 | Medicine batch passport with the medicines agency's suspensions. Idea from Gemini; overlaps BanderolPass (#24, dropped). | ⚪ unverified |
| 39 | Access-review receipt | C3 | Quarterly review of privileged access signed by manager and auditor. Idea from Perplexity; overlaps AccessTrail (#12). | ⚪ unverified |
| 40 | Pentest remediation ledger | C3 | Each pentest finding and its fix as signed versions. Idea from Perplexity; overlaps PentestProof (#28, merged into OraZero). | ⚪ unverified |
| 41 | Licence validity check | C1 | "Was this licence valid on that day?" Idea from Perplexity; overlaps Ura's accreditation checks (#1). | ⚪ unverified |
| 42 | Construction-product passport | C2 | Passport for building products. Idea from Perplexity; overlaps CertPass (#9). | ⚪ unverified |
| 43 | "AI or real?" content check | C3 | Team lead's idea (6 Dec): tell real from AI-generated video, photo, audio and documents. A registry cannot detect AI; it can prove a known publisher registered an original at a time. Same ground as Origjinali (honorable mention in [PROMISING-IDEAS.md](PROMISING-IDEAS.md)). | ⚪ being researched; no verdict yet |
| 44 | CertiChain | C1 | Universities issue diplomas as TARs with a QR; employers scan and see Valid, Revoked or Invalid; revocation is a new version, so the old one stays readable. Architecture: React + Vite, Node.js + Express, Compellio Registry, Docker. Cases: KEK (471 candidates checked by hand, Dec 2024), Prizren (~1,679 diplomas, Aug 2026), fake German certificates for visas (2023). Overlaps Ura (#1). Card: [CERTICHAIN.md](CERTICHAIN.md). | ⚪ new (7 Dec) |
