# Analiza e Tringës: puna e ekipit, cilën ide e mbështes, dhe një ide e re

4 dhjetor 2026 · Tringa (me ndihmën e Claude). Afati: **e diel 13 dhjetor, 23:59 CET**, pra kanë mbetur **9 ditë**.

Burimet që u lexuan: faqja zyrtare, të tri briefet PDF (v1.2), `main` (puna e Gentianit), dega e feedback-ut (PR #1) dhe dega me idetë e reja për C3.

> **Shënim për autorësinë:** commit-et në `main` janë të Gentianit (VocaDev). Feedback-u në PR #1 është i nënshkruar "Zoje", ndërsa commit-et e degës me idetë C3 i ka bërë Claude, pa emër njeriu. E kam supozuar që **Flutura = feedback-u/RAPORTI (PR #1)** dhe **Arianti = idetë e reja C3**. Nëse është ndryshe, ndërroni vetëm emrat. Vlerësimi i punës mbetet i njëjtë.

---

## 1. Çka kërkojnë realisht të tri challenge-t (nga briefet)

| | C1: Certifikime | C2: Pasaporta digjitale të produktit | C3: Siguri kibernetike |
|---|---|---|---|
| Sektori | Sektori publik dhe akademia | Industria | Kompanitë IT, startup-et, SME-të |
| Detyra | Lësho, regjistro dhe verifiko certifikime (diploma, kurse, akreditime, licenca) përmes Compellio Registry API | Krijo dhe menaxho DPP: origjina, përbërja, cikli i jetës, përputhshmëria | Forco një proces sigurie: integriteti i softuerit, të dhënave, log-eve dhe dokumenteve, ose gjurmimi i aseteve dhe qasjes. Opsionale: BCBCTI |
| Kush duhet të shihet në demo | Lëshuesi + pala e tretë që verifikon | Prodhuesi + blerësi, rregullatori ose ricikluesi | Një kërcënim konkret dhe si e zgjidh PoC-ja |

**Rregullat e njëjta për të tria:**
- **70%** fushëveprimi dhe funksionaliteti: a punon, a e përdor Registry API-në siç duhet, a përputhet me raportin.
- **30%** plani i adoptimit: a ka përdorues dhe blerës real, dhe rrugë për t'i arritur.
- Dorëzohen **të tria**: raporti (max 4 faqe, template i Compellio), repo-ja dhe video 2-minutëshe. Pa to, ose pa integrimin me Registry API, **nuk vlerësohet**.
- "Your interpretation": shembujt janë vetëm pikënisje. UI-në mund ta bëjmë me AI, sepse teknikisht gjykohet **integrimi me Registry**. Briefet thonë që "një PoC që punon merr disa ditë".
- Vlerësimi nga Compellio bëhet 14–16 dhjetor, Selection Day online 17 dhjetor dhe ceremonia 18 dhjetor. Çmimet: €1,500 / €800 / €400 **për secilën sfidë**.

**Përfundimi kryesor:** juria nuk shpërblen idenë më të zgjuar. Shpërblen **PoC-në që punon dhe e përdor thellë Registry-n** (versionet me `PUT`, leximin e versioneve të vjetra, verifikimin e checksum-it on-chain), plus **një blerës me emër**. Me këtë kriter i kam vlerësuar të gjitha idetë më poshtë.

---

## 2. Vlerësimi i punës

### Gentiani: kërkimi, shortlista dhe Registry (`main`)

**Nota ime: 9/10 për kërkimin, 4/10 për gatishmërinë për dorëzim.**

Çka është shumë e mirë:
- **Puna më e vlefshme e gjithë ekipit është `REGISTRY.md`.** E ka lexuar kodin burimor të DCAP.Web v0.0.7 dhe ka gjetur që `sd`, `DELETE` dhe `find` lokalisht nuk punojnë si në dokumentacion, si dhe që checksum-i nuk është JCS. Kjo na shpëton nga një demo që do të dështonte para jurisë.
- Disiplinë e rrallë me burimet (✅ / ⚠️ / ❓), dhe mashtrimet shënohen si akuza.
- Çdo ide ka "pse blockchain", "kush është pala që s'besohet" dhe "kush paguan". Mendon si juria.
- I ka hedhur idetë e dobëta me arsye të sakta. Rasti më i mirë: "vula e zgjedhjeve" ("mashtruesi e bën regjistrimin e parë"). Kjo logjikë vlen për çdo ide tonën.
- **Ura** ka të vetmin sinjal real blerësi deri tani: koordinatori i UIBM-së e quajti C1 "very relevant and needed" dhe ofroi bashkëpunim.

Çka mungon:
- **Kodi nuk ka nisur ende**, e 70% e pikëve vjen nga kodi. Testi i Registry-t i "ditës së parë" ende nuk është bërë, edhe pse është planifikuar që më 26 nëntor.
- 29 ide, 4 në shortlistë, dhe **asnjë e mbyllur**. Vendimi ishte planifikuar për 29–30 nëntor e ende thuhet "not locked".
- Dokumentet janë të dendura dhe në anglisht. Raporti final ka max 4 faqe, kështu që shumica e këtij materiali duhet shkurtuar.

### Flutura: feedback-u dhe RAPORTI (PR #1)

**Nota ime: 8/10.**

Çka është shumë e mirë:
- Feedback-u më i ndershëm në repo: "0 rreshta kod, 17 ditë, provime më 5 e 8 dhjetor". Ka pasur të drejtë, dhe kjo vlen edhe më shumë sot.
- Ka gjetur kundërthëniet mes dokumenteve dhe ka propozuar ndarje konkrete të punës me data.
- RAPORTI për Pastër-in është kërkim i fortë: 93/495 mostra, 5,278 njësi të tërhequra, barkodi 381, mosmarrëveshja Vita–AUV.
- Ideja "kontrolli i dosjes së tenderit" (`status_at(dokument, data)`) është përdorimi më elegant i versionimit në gjithë repo-n.

Çka mungon:
- Rekomandon **Pastër**, por pranon vetë që **asnjë qumështore nuk ka thënë po**, dhe që qumështoret që mashtrojnë nuk do të bashkohen. Pjesa e 30% mbetet hamendje.
- Pastër ka problemin e "regjistrimit të parë": qumështorja i fut vetë shifrat. Registry-ja e bën të pamundur ndryshimin e gënjeshtrës më vonë, por jo gënjeshtrën e parë. Kjo është thënë, por nuk është zgjidhur.
- PR #1 ende nuk është bashkuar, kështu që `main` dhe feedback-u ende nuk pajtohen për renditjen.

### Arianti: katër idetë e reja për C3

**Nota ime: 7/10 për idetë, 9/10 për origjinalitetin.**

Çka është shumë e mirë:
- **IBAN-Roja** është ideja teknikisht më e bukur e repo-s: **mosha e versionit është vetë sinjali i sigurisë** ("ky IBAN u shtua para 2 orësh"). Mund të ndërtohet për 3–4 ditë. Ka edhe një "hook" të freskët: aplikimi i Kosovës për SEPA, i mirëpritur nga BE-ja më 19 nëntor 2026.
- **Origjinali** (regjistri i origjinaleve kundër deepfake-ve) ka demon më të fortë "wow" dhe raste reale të 2026-ës.
- Kufizimet i thotë vetë hapur: "provojmë origjinalin, nuk e zbulojmë deepfake-un", dhe rasti i IBAN-it në Kosovë është i vitit 2015.

Çka mungon:
- **Origjinali:** blerësi është i dobët. Redaksitë nuk paguajnë, dhe pHash-i punon jashtë Registry-t, kështu që pjesa që gjykohet teknikisht është e hollë. Përveç kësaj, demo me deepfake ka rrezik etik dhe ligjor nëse nuk bëhet me fytyrat tona.
- **IBAN-Roja:** nuk ka rast lokal të ri, nuk ka kontakt me emër, dhe "pse jo vetë banka?" nuk ka përgjigje të plotë.
- Vula Zyrtare dhe Kopja e Pastër janë, siç e thotë vetë, veçori dhe jo ide më vete.

### Tabela përmbledhëse (renditja ime)

| Ideja | Sfida | 70%: punon dhe përdor thellë Registry-n | 30%: blerës real *sot* | Rreziku për 9 ditë | Vlerësimi im |
|---|---|---|---|---|---|
| **Ura** (+ tender mode) | C1 | Shumë i lartë (ISSUER + CERT, "valid on that date") | **I vetmi me sinjal real** (UIBM) | I ulët | **1** |
| IBAN-Roja | C3 | Shumë i lartë (mosha e versionit) | I ulët deri mesatar | I ulët | 2 |
| **Bilanci Një** (e reja, më poshtë) | C1/C3 | Shumë i lartë | Mesatar (bankat + zyrat e kontabilitetit) | Mesatar | 3 |
| Publiko | C3 | I lartë | Mesatar (UIBM) | I ulët | 4 |
| Pastër | C2 | I lartë | I ulët (asnjë qumështore) | Mesatar | 5 |
| Zarfi | C3 | I lartë | Mesatar | Mesatar | 6 |
| Origjinali | C3 | Mesatar (pHash jashtë Registry-t) | I ulët | Mesatar deri i lartë | 7 |

---

## 3. Cilën ide e mbështes: **Ura (C1)**

Arsyet, sipas mënyrës si gjykon juria:

1. **30% është pjesa më e vështirë për studentët, dhe Ura e ka tashmë.** UIBM e quajti C1 "very relevant and needed" dhe ofroi bashkëpunim. Asnjë ide tjetër nuk ka një blerës që ka folur me ne. Një letër interesi nga universiteti merret brenda 9 ditëve.
2. **70%:** historia e versioneve *është* produkti (lëshuar → korrigjuar → revokuar; lëshuesi akredituar → pezulluar). Kjo e tregon thellësinë e API-së, jo vetëm një `POST`.
3. **Përputhet fjalë për fjalë me briefin e C1:** "how an issuer records a credential and how a third party checks that it is authentic".
4. **Rreziku teknik është më i ulëti,** dhe puna e Gentianit në Registry na jep bazë të gatshme.
5. **"Tender mode"** (ideja e Flutures) futet në Ura si skenari i dytë i demos ("valid on 29 Sep?"). Kështu bashkohet më e mira e dy ideve në një dorëzim.

Rreziku që e pranoj: C1 ka gjasë të jetë kategoria më e mbushur. Përgjigjja: ne nuk konkurrojmë me "diplomë + QR". Konkurrojmë me **"valid *në atë datë*" + lëshuesi i akredituar *në atë datë*** + verifikues në shfletues që nuk na beson as neve. Këtë ekipet e tjera nuk ka gjasë ta kenë.

Nëse ekipi vendos C3, **IBAN-Roja** është zgjedhja ime e dytë, para Origjinalit.

---

## 4. Ide e re: **Bilanci Një**, pasqyra financiare e vetme që banka mund ta verifikojë

*Kartela e plotë sipas formatit të `PROMISING-IDEAS.md`. Statusi: ⚪ e re, për diskutim.*

- **Problemi:** një firmë mund t'i japë **ATK-së një bilanc** (fitim i ulët, tatim i ulët) dhe **bankës një tjetër** (fitim i lartë, kredi më e madhe). Banka sot e merr pasqyrën financiare si PDF ose letër dhe nuk ka si ta dijë nëse është e njëjta pasqyrë që u auditua ose u dorëzua. Ligji e bën profitin në pasqyra bazë për tatimin, dhe bankat kërkojnë pasqyrat e 1–3 viteve të fundit për kredi (✅ ATK, ⚠️ kerko.com). **❓ Nuk kam gjetur ende rast publik në Kosovë** me "dy bilance" para bankës. Ky duhet të jetë hapi i parë i validimit (pyetja për 3 banka dhe 3 zyra kontabiliteti: "a ju ka ndodhur?").
- **Pala që s'besohet:** firma, pra huamarrësi. **Kush e bën regjistrimin e parë:** kontabilisti i licencuar ose auditori, që është palë e tretë me licencë që rrezikon. Kështu shmanget gabimi i "vulës së zgjedhjeve" (ku mashtruesi e bën regjistrimin e parë), që Gentiani e identifikoi saktë.
- **Produkti:**
  - Kur auditori nënshkruan opinionin, ose kontabilisti i licencuar i mbyll pasqyrat, aplikacioni bën `POST` të një TAR-i `FS-{NUI}-{viti}`. Përmbajtja: hash-i i PDF-së, **hash i kripur për çdo rresht kyç** (të hyrat, fitimi, detyrimet, paraja), lloji (e audituar / e paaudituar), dhe ID-ja e auditorit.
  - Çdo ndryshim i mëvonshëm (riparaqitje, korrigjim) bëhet `PUT` me arsye, dhe historia mbetet e lexueshme.
  - `AUDITOR-{licenca}` është TAR i veçantë, me versione "aktiv → pezulluar". Ky është i njëjti motor si `ISSUER` te Ura, pra kodi ripërdoret.
- **Verifikimi (falas për bankën):** zyrtari i kredisë skanon QR-në në pasqyrë, ose shkruan NUI-në dhe vitin:
  - 🟢 "E njëjtë me v1, e audituar nga X më 28 mars 2026, auditori ishte i licencuar në atë datë."
  - 🔴 "**Fitimi neto nuk përputhet** me versionin e regjistruar" (tregohet vetëm cili rresht, jo vlera: banka shkruan vlerën që ka, dhe aplikacioni krahason hash-in e kripur).
  - 🟠 "U riparaqit në v2 më 3 dhjetor, arsyeja: korrigjim i amortizimit."
- **Pse blockchain:** asnjë palë e vetme nuk duhet ta mbajë regjistrin. As firma, as zyra e kontabilitetit, as ne nuk mund ta ndërrojmë versionin e parë pa lënë gjurmë. Banka verifikon pa i besuar askujt, dhe shifrat nuk dalin publike (vetëm hash-e të kripura).
- **Sfida:** **C1** (opinioni i auditorit dhe licenca e kontabilistit janë "professional accreditations", plus "a third party checks it is authentic"), ose **C3** ("proving the integrity of documents"). Do ta pyesnim në Discord. Mendoj se C1 e ngre lart si "Ura për pasqyrat financiare".
- **Blerësi dhe përdoruesi:**
  - **Paguajnë bankat:** departamentet e rrezikut të kredisë, me abonim ose me pagesë për verifikim.
  - **Regjistrojnë falas:** zyrat e kontabilitetit dhe të auditimit, sepse u jep "badge" cilësie.
  - **Aleatët:** SCAAK (shoqata e kontabilistëve), KKRF (rregullatori, Ligji 06/L-032), Shoqata e Bankave të Kosovës.
  - **Letra më e shpejtë për ne:** një zyrë kontabiliteti, ose profesorët e kontabilitetit në UMIB që punojnë në praktikë.
- **Demo 2-minutëshe:** auditori vulos pasqyrën e firmës "Demo SHPK" → banka skanon, 🟢 → firma i ndërron fitimin nga €40k në €140k në PDF dhe e dërgon për kredi → 🔴 "fitimi neto nuk përputhet" → auditori pezullohet → pasqyra e re e nënshkruar prej tij shfaqet 🟠 "auditori jo aktiv në këtë datë" → linku në explorer-in e Shadownet.
- **Pse e veçantë:** askush në garë nuk ka gjasë ta sjellë, **lidhet me drejtimin tonë (kontabilitet)**, dhe e ripërdor 70% të kodit të Ura-s dhe Publiko-s (diff-i rresht për rresht). Pra mund të shërbejë edhe si **"modul i dytë" brenda Ura-s** nëse nuk zgjidhet si ide më vete.
- **Rreziqet:**
  - Rasti lokal nuk është konfirmuar ende (❓).
  - Firmat e vogla nuk auditohen. Atëherë regjistron kontabilisti i licencuar, i cili ka më pak për të humbur se auditori.
  - Bankat mund të thonë "ne i kërkojmë pasqyrat drejtpërdrejt nga ATK". Kjo duhet pyetur, sepse nëse ATK u jep qasje bankave, ideja dobësohet shumë.
  - Ligji i kontabilitetit po ndryshohet (projektligji 2026): të kontrollohet a fut ndonjë regjistër publik të pasqyrave.

---

## 4b. Tri mega ide të reja

Pas një kërkimi të thellë kam shtuar edhe tri ide të reja, një për secilën sfidë: **Dosja e Gjallë e Kandidatit** (C1, patentat), **SpecPass** (C2, speci dhe ajvari për eksport) dhe **Gjurma e Pronës** (C3, dokumentet e pronës). Kartat e plota janë te [TRI-MEGA-IDE.md](TRI-MEGA-IDE.md).

## 5. Çka mund të bëj unë (Tringa) në hackathon

1. **Pjesa e 30%, letrat e interesit dhe plani i adoptimit:** kontaktoj UIBM-në (zyra e studentëve dhe zyra e karrierës) për Ura-n dhe 2–3 qendra trajnimi të akredituara. Nëse marrim Bilanci Një, kontaktoj edhe zyrat e kontabilitetit dhe profesorët.
2. **Frontend-i:** faqja e verifikimit (🟢/🔴/🟠, skanimi i QR-së, kontrolli në grup i 30 kodeve) dhe paneli i lëshuesit. Në projektin e kontabilitetit kam punuar me UI (dizajni, format, tabelat), kështu që këtë mund ta marr përsipër plotësisht.
3. **Verifikuesi në shfletues:** JCS + SHA-256 kundrejt `getChecksum(v)` në kontratë. Është pjesa që juria e sheh si "përdorim i duhur i API-së", dhe mund ta bëj bashkë me Gentianin.
4. **Raporti 4-faqësh** në template-in e Compellio: shkurtimi i kërkimit të Gentianit dhe Flutures në 4 faqe, në anglisht të qartë.
5. **Testimi para dorëzimit:** kaloj nëpër demo si juri (a punon nga zeroja, a përputhet me raportin) dhe e ndihmoj xhirimin e videos 2-minutëshe.

---

## 6. Propozim plani për 9 ditët

| Data | Çka | Kush (propozim) |
|---|---|---|
| Sh 5 dhj | **Vendimi përfundimtar** + aplikimi + testi i Registry-t (1 orë) | Të gjithë · Gentiani (Registry) |
| Sh 5 – D 6 | Email/telefon për letrat e interesit (UIBM, qendrat, zyrat e kontabilitetit) | Tringa · Flutura |
| 6 – 9 dhj | Motori: ISSUER/CERT, `PUT` për ndryshimet, "status në datën X" | Gentiani · Arianti |
| 6 – 9 dhj | UI: lëshuesi, verifikuesi, kontrolli në grup | Tringa |
| 9 – 10 dhj | Verifikuesi në shfletues + kalimi në Shadownet | Gentiani · Tringa |
| 10 dhj | **Build freeze** | |
| 11 – 12 dhj | Video 2-min + raporti 4 faqe | Flutura · Tringa · Arianti |
| 13 dhj, para 20:00 | Dorëzimi (jo në 23:59) | Gentiani |

## Pyetje për Discord-in e garës
- A lejohen studentët e UMIB-së (faqja thotë "BlockJump graduates and students", ndërsa briefet përmendin vetëm UP-në)?
- A mund ta ndërrojmë sfidën pas aplikimit?
- Bilanci Një: C1 apo C3?
- A testojnë jurorët në Registry lokal apo në Shadownet?
