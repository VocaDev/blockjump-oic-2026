# Tringa: gjetjet e kërkimit për BlockJump OIC 2026

Krejt gjetjet e mia në një vend: analiza e punës së ekipit, ideja që mbështes, Bilanci Një, tri mega idetë e reja (Pjesa B), roli im dhe plani.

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

Pas një kërkimi të thellë kam shtuar edhe tri ide të reja, një për secilën sfidë: **Dosja e Gjallë e Kandidatit** (C1, patentat), **SpecPass** (C2, speci dhe ajvari për eksport) dhe **Gjurma e Pronës** (C3, dokumentet e pronës). Kartat e plota janë më poshtë, te [**Pjesa B**](#pjesa-b-tri-mega-ide-të-reja).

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

---

## Pjesa B: Tri mega ide të reja

*Tri ide që i kthejnë mashtrimet në histori të verifikueshme.*

Më poshtë janë tri ide, një për secilën sfidë. Secila mbështetet në një problem të dokumentuar në Kosovë në vitet 2025-2026. **C1 "Dosja e Gjallë e Kandidatit"** e kthen dosjen e kandidatit për patentë shoferi në një TAR që rritet versionin pas versioni. **C2 "SpecPass"** i jep pasaportë me versione çdo loti eksporti të specit, specit të bluar dhe ajvarit, të lidhur me barkodin e ri GS1 381. **C3 "Gjurma e Pronës"** krijon një gjurmë dokumentesh për çdo parcelë dhe një kontroll që noteri e bën para se të noterizojë. Të treja e përdorin Registry-n e Compellio-s ashtu siç është ndërtuar: POST krijon regjistrin nga një palë që nuk është ajo e dyshuara, çdo PUT shton një version të ri dhe versionet e vjetra mbeten të lexueshme, ndërsa checksum-i on-chain kap çdo ndryshim të fshehtë. Kjo i përgjigjet drejtpërdrejt 70%-shit të vlerësimit. Për 30%-shin (përdorues dhe blerës realë në Kosovë), C1 ka avantazhin më të madh: një rast mashtrimi me patenta ndodhi në vetë Mitrovicën në janar 2025, dhe një autoshkollë lokale arrihet me këmbë brenda 9 ditëve. C3 ka problemin me vlerën më të madhe (EUR 1,6M deri në 12M për rast) dhe noterë në Mitrovicë që mund të vizitohen. C2 ka provat më të forta në nivel BE-je (katër refuzime RASFF në kufi), por kontaktet e saj janë larg Mitrovicës dhe të paverifikuara. Rekomandimi: **ndërtoni C1 si hyrjen kryesore nëse ekipi mund të paraqesë vetëm një**. Ruani C3 si hyrjen me ndikimin më të madh, sepse aty ka më shumë para në lojë dhe mungesa e verifikimit midis institucioneve është e dokumentuar qartë. Afati është 13 dhjetor 2026, pra rreth 9 ditë nga sot (4 dhjetor). Plani i ndërtimit për secilën ide është rreth 5 ditë, dhe ditët e mbetura shkojnë për kontaktet dhe videon.

Shënim për burimet: ✅ do të thotë se faqja u lexua e plotë. ⚠️ do të thotë se u pa vetëm fragmenti nga motori i kërkimit. Telegrafi dhe Kosovo Online kthyen gabimet HTTP 402/403, prandaj çdo gjë prej tyre është ⚠️ dhe duhet hapur në shfletues para se të vihet në slajd.

### C1: mashtrimi i patentave fshihet në dosjen pas kartës, jo te karta

#### Problemi i dokumentuar në Kosovë (2025-2026)

Karta e patentës ka elemente sigurie. Mashtrimi ndodh te **dosja e vërtetimeve pas saj**: orët e teorisë dhe të praktikës nga autoshkolla, certifikata mjekësore dhe certifikata e ndihmës së parë nga Kryqi i Kuq. Në operacionin **"PATENTA" më 29 maj 2025** u arrestuan **11 të dyshuar** në Prishtinë, Gjilan dhe Gjakovë. U kontrolluan 10 lokacione, mes tyre zyrat rajonale të ekzaminerëve të MMPHI-së dhe autoshkolla. U sekuestruan **€16.145, CHF 6.660**, një AK-47 dhe 17 telefona ✅ ([Policia e Kosovës](https://www.kosovopolice.com/?p=51161)). Më 15 shtator 2025 u ndaluan tre persona, dy të lidhur me një autoshkollë dhe një me degën e Kryqit të Kuq në Fushë Kosovë, për falsifikim dokumenti zyrtar (neni 427 KPRK) me qëllim plotësimin e dosjeve të kandidatëve ✅ ([Periskopi](https://periskopi.com/en/2025/9/people-arrested-faked-drivers-license-documents)). Rasti më i afërt për ekipin: më **15 janar 2025, në Mitrovicë**, u arrestua një instruktor i një autoshkolle private bashkë me kandidatin, sepse dyshohej se kishte marrë para për ta ndihmuar të kalonte testin e teorisë për kategorinë B ✅ ([Periskopi](https://periskopi.com/en/2025/1/police-arrest-people-mitrovica-money-facilitate-anothers-driving)). Kosovo 2.0, më **4 gusht 2026**, shkruan se me pagesë mund të blihet "i gjithë procesi, nga certifikata mjekësore deri te rezultati përfundimtar" ✅ ([K2.0](https://kosovotwopointzero.com/en/deep-rooted-corruption-in-the-drivers-licensing-process)).

Modeli i vërtetimeve të prapadatuara shihet më qartë në një rast nga Prizreni në janar 2024. Një klinikë lëshoi certifikata mjekësore pa i ekzaminuar kandidatët, dhe dy autoshkolla vërtetuan trajnime për kandidatë që, sipas dyshimeve, nuk ishin fare në Kosovë ✅ ([Policia e Kosovës](https://www.kosovopolice.com/?p=44784)). Ky rast është nga 2024, ndaj përdoreni si kontekst dhe jo si titull. Një aktakuzë kundër 10 pronarëve të autoshkollave dhe ekzaminerëve, që mbulon periudhën 2024 deri në maj 2025, flet për nënshkrime të rreme që vërtetonin ligjërata dhe orë praktike ⚠️ ([Telegrafi](https://telegrafi.com/te-perfshire-pronare-autoshkollash-e-ekzaminere-dosja-e-prokurorise-ndaj-10-te-dyshuarve-per-dallavere-patente-shofere/)). Zëvendësministri Durmishi foli për "qindra" raste. Një ekzaminer kishte testuar mbi 200 kandidatë për praktikë brenda dy javësh. Ministria paralajmëroi **anulim të testeve dhe konfiskim të patentave** nëse gjykata i konfirmon dyshimet ⚠️ ([Telegrafi](https://telegrafi.com/keqperdorimet-ne-njesite-per-patente-shofere-ne-kosove-nis-konferenca/), data ka gjasë të jetë fillimi i 2024). Një rast i 23 marsit 2026 në Prishtinë, me katër të ndaluar, është vetëm fragment ⚠️ ([Telegrafi](https://telegrafi.com/ndalohen-kater-persona-nen-dyshimet-per-dallavere-me-patente-shofere-ne-prishtine/)) dhe nuk duhet vënë në slajd pa u verifikuar.

#### Kush është pala e pabesueshme dhe kush shkruan të parin

Palët e pabesueshme janë autoshkolla dhe instruktori, klinika, dega e Kryqit të Kuq, madje edhe ekzaminuesi. Verifikuesi është tjetërkush: njësia e patentave në MMPHI, e më vonë policia, prokuroria, siguruesit ose punëdhënësit e shoferëve. Këtu duhet të jeni të sinqertë para jurisë, sepse **regjistrin e parë (POST) e krijon autoshkolla, që është vetë palë e pabesueshme**. Zgjidhja është që çdo orë mësimi të **konfirmohet nga një palë e dytë**: kandidati skanon një QR ose fut një OTP në telefonin e vet. Kjo e mbyll vetëm pjesërisht modelin e Prizrenit, sepse skanimi mund të bëhet edhe nga larg. Gjeolokacioni opsional ndihmon, por hap çështje privatësie.

#### Pse versionimi dhe blockchain-i

Blockchain-i nuk provon që mësimi ndodhi. Provon katër gjëra. E para, **kur** u shkrua çdo vërtetim: 30 "orë" të shkruara mbrëmjen para provimit duken në historinë e versioneve. E dyta, **kush** e shkroi çdo version. E treta, që asgjë nuk u ndryshua apo u fshi më pas. E katërta, revokimi: kur gjykata konfirmon mashtrimin, shtohet versioni "REVOKUAR". Versionet e vjetra mbeten, kështu që lexohet "e vlefshme më 10 maj, e revokuar më 3 nëntor". Kjo i përgjigjet drejtpërdrejt paralajmërimit të ministrisë për konfiskim pas vendimit të gjykatës.

#### Harta e regjistrit në Registry

| Ngjarja | Thirrja | Kush shkruan | Çfarë ruhet (pa të dhëna personale) |
|---|---|---|---|
| Regjistrimi i kandidatit | **POST** → TAR v1 | Autoshkolla | ID pseudonime, kategoria, kodi i shkollës |
| Çdo orë teorie/praktike | **PUT** → v2…vN | Instruktori + konfirmimi QR/OTP i kandidatit | data/ora, kohëzgjatja, ID e instruktorit |
| Certifikata mjekësore | **PUT** | Klinika | SHA-256 i PDF-së |
| Certifikata e ndihmës së parë | **PUT** | Kryqi i Kuq | SHA-256 i PDF-së |
| Rezultati i teorisë / praktikës | **PUT** | Ekzaminuesi (MMPHI) | rezultati, data, ID e ekzaminuesit |
| Patenta e lëshuar | **PUT** | MMPHI | numri i patentës (i hash-uar) |
| Revokimi | **PUT** | MMPHI pas vendimit gjyqësor | "REVOKUAR", referenca e vendimit |

Faqja e verifikimit e rillogarit SHA-256 dhe e krahason me checksum-in on-chain të çdo versioni. Rregullat për anomali japin paralajmërime si "më shumë se 8 orë në një ditë", "orë të regjistruara pas datës së provimit" ose "ekzaminuesi me mbi X kandidatë në javë".

#### Përdoruesi, blerësi dhe kontakti i parë brenda 9 ditëve

Kontakti i parë realist është **një autoshkollë në Mitrovicë**, si përdoruese dhe pilot për "shkollë të pastër". Argumenti për të: pas arrestimit të vitit 2025 në qytet, kjo i provon ministrisë dhe klientëve se punon me transparencë. Shkoni personalisht nesër dhe kërkoni një letër interesi. **MMPHI (Departamenti për patenta shoferi)** është blerësi i ardhshëm. Në 9 ditë synoni vetëm një kërkesë për takim me email, jo kontratë. **Kryqi i Kuq i Kosovës** ka arsye reputacioni pas shtatorit 2025. **Kolegji Tempulli**, i autorizuar deri në 2030 për trajnimin e instruktorëve ⚠️ ([Tempulli](https://www.tempulli.org/en/post/tempulli-college-s-authorization-extended-until-2030-for-the-training-of-driving-instructors)), është partner i mundshëm për modulin e regjistrit të instruktorëve. Nuk u gjet asnjë shoqatë e autoshkollave me emër, ndaj kontrolloni ARBK-në ose pyesni vetë shkollat.

#### Skenari i demos (2 minuta)

**0:00** Titulli i Mitrovicës 2025 dhe operacioni PATENTA. **0:20** Shkolla regjistron kandidatin (POST). **0:35** Tre orë mësimi, kandidati skanon QR-në (3 PUT). **0:55** Klinika dhe Kryqi i Kuq ngarkojnë certifikatat (PUT me hash). **1:10** Ekzaminuesi hap faqen e verifikimit: afati kohor është i gjelbër dhe checksum-et përputhen. **1:25** Tentativë manipulimi: dikush ndryshon datën e një ore në databazë dhe sistemi tregon mospërputhje të checksum-it. **1:40** Gjashtë muaj më vonë, ministria shton versionin "REVOKUAR – vendim gjyqësor". Policia skanon QR-në e patentës në rrugë dhe sheh "e revokuar që nga …", ndërsa versionet e vjetra janë ende të dukshme. **2:00** Mbyllja.

#### Plani i ndërtimit (~5 ditë)

Dita 1: klienti i API-së së Compellio-s dhe modeli i të dhënave. Dita 2: ndërfaqja e shkollës dhe konfirmimi me QR nga kandidati. Dita 3: afati kohor për verifikuesin dhe kontrolli i checksum-it. Dita 4: revokimi dhe rregullat e anomalive. Dita 5: përmirësimet e fundit dhe videoja. Fizibiliteti është i lartë, sepse përdor të njëjtin model POST/PUT/GET kudo.

#### Rreziqet, kundërshtimi më i fortë dhe rezervat

Rreziqet janë katër. Ministria nuk ka nxitje të integrohet shpejt. Të dhënat personale kërkojnë kujdes, ndaj ruani vetëm hash-e dhe ID pseudonime. Shkollat që bashkëpunojnë në mashtrim mund të fusin të dhëna të rreme ("garbage in"). Disa prova të Telegrafit janë vetëm fragmente. Gjithashtu, "certifikatat e aftësisë" janë në listën e përjashtimeve. Nëse kjo përfshin certifikatën mjekësore, paraqiteni atë vetëm si një shtojcë të hash-uar brenda dosjes, jo si idenë kryesore.

**Kundërshtimi më i fortë:** "Një shkollë e korruptuar thjesht do të regjistrojë orë të rreme në kohë reale." **Përgjigjja:** Po, mundet, por atëherë duhet ta kryejë çdo gënjeshtër në një moment të caktuar, me konfirmimin e kandidatit, përgjithmonë dhe me identitetin e vet. Plotësimi masiv i orëve dhe orët pas provimit nuk fshihen dot. Pikërisht këtë përshkruan aktakuza (nënshkrime të rreme të shtuara në dosje), dhe regjistri bëhet provë në gjykatë.

**Rezerva 1** është një pasaportë kualifikimesh dhe lejesh pune për punëtorët e huaj. Ka një rast të dokumentuar: punëtorë nepalezë të sjellë për çminim pa kualifikim, me "dokumentacion të rremë", dhe kompania u mbyll ✅ ([Prishtina Insight, gusht 2026](https://prishtinainsight.com/modern-slavery-the-hidden-exploitation-of-migrant-workers-in-kosovo-mag/)). Është më e dobët, sepse provat kanë të bëjnë më shumë me shfrytëzimin sesa me falsifikimin, dhe blerësi gjendet më vështirë. **Rezerva 2** është një regjistër licencash për instruktorët dhe ekzaminuesit, ku ruhen statuset e lëshuar, pezulluar dhe shkarkuar. Mund të tregohet edhe si modul i idesë kryesore, me pyetjen "a ishte i licencuar ky ekzaminues në atë datë?".

### C2: speci kosovar u refuzua katër herë në kufirin e BE-së

#### Problemi i dokumentuar (2025-2026)

Një gjurmues i të dhënave RASFF (agregues dytësor, jo RASFF Window zyrtar) rendit **katër refuzime në kufi për produkte me origjinë nga Kosova** ✅ ([fruit-risk RASFF tracker](https://rasff.fruit-risk.com/detail/kosovo.html)). Më 21 gusht 2025, specit të kuq të bluar iu gjet **ochratoxin A 48 µg/kg kundrejt kufirit 20** (Slloveni, ref. 2025.6380). Më 12 maj 2026, paprika e grirë kishte **ochratoxin A 92,5 µg/kg** (Finlandë, e asgjësuar, 2026.4176). Më 20 maj 2026, pluhuri i paprikës kishte **carbofuran 0,044 kundrejt 0,02 mg/kg** (Finlandë, e asgjësuar, 2026.4462). Më 23 shtator 2026, speci kishte **nikel 1,96 kundrejt 0,4 mg/kg** (Kroaci, i asgjësuar, 2026.8442). Numrat e referencës mund të verifikohen në [RASFF Window](https://webgate.ec.europa.eu/rasff-window/). AUV-ja, sipas Telegrafit, konfirmoi rastin e carbofuran-it dhe nisi kontrolle zyrtare në vend ⚠️ ([Telegrafi](https://telegrafi.com/asgjesohet-sasia-e-specit-te-kuq-besiana-rezultoi-pozitiv-me-prezence-te-pesticidit-carbofuran/)). Carbofuran-i është i ndaluar në BE ([Wikipedia](https://en.wikipedia.org/wiki/Carbofuran)). Në pitch citoni vetëm referencën publike RASFF dhe jo emrin e prodhuesit, për të shmangur rrezikun e shpifjes.

Pjesa e dytë e problemit lidhet me origjinën. Më **18 shkurt 2026**, Kosova siguroi prefiksin GS1 **381**, në vend të prefiksit 390 që përdorej përkohësisht që nga 2003 dhe nuk ishte global. Para kësaj, eksportuesit regjistronin barkodet jashtë vendit, shpesh në Shqipëri, dhe mallrat kosovare dilnin në raftet e BE-së si nga vende të tjera. Kushtrim Ajvazi nga Shoqata e Prodhuesve tha se përmes barkodit konsumatorët mund të verifikojnë "origjinën, prodhuesin dhe përbërjen". Barkodet 381 i lëshon Oda Ekonomike e Kosovës ✅ ([RFE/RL](https://www.rferl.org/amp/kosovo-barcode-exports-made-in-kosovo/33681815.html)). Speci për eksport kultivohet kryesisht në Rahovec. Analizat bëhen në Pejë, Tiranë dhe Gjermani ⚠️ ([Slobodna Evropa](https://www.slobodnaevropa.org/a/kosovo-uzgoj-i-izvoz-paprike-ajvarke-ajvar-eu/32068796.html)).

#### Pala e pabesueshme dhe kush shkruan të parin

Pala e pabesueshme është paketuesi ose eksportuesi, bashkë me zinxhirin e furnitorëve të lotit. **Regjistrin e parë nuk e krijon eksportuesi.** Fermeri ose kooperativa bën POST për TAR-in e lotit: parcela, varieteti, data e korrjes dhe pesticidet e përdorura. Pastaj **laboratori i akredituar** bën PUT me rezultatet për ochratoxin A, pesticidet dhe metalet e rënda (hash i PDF-së). Paketuesi dhe eksportuesi vijnë pas tyre.

#### Pse versionimi dhe blockchain-i

Në rastet RASFF, rezultatet dolën vetëm **në kufirin e BE-së**. Pasaporta e bën rezultatin e laboratorit para dërgesës të pandryshueshëm dhe të datuar. Kështu importuesi sheh se "rezultati i laboratorit, v2, erdhi para paketimit, v3". Nëse ndodh një tërheqje nga tregu, ajo shtohet si version i ri dhe e sheh kushdo që skanon QR-në, ndërsa versionet e mëparshme mbeten si gjurmë auditimi për AUV-në dhe importuesin. Kur rezultati para dërgesës nuk përputhet me rezultatin në kufi, mospërputhja provohet dhe gjurmohet deri te një aktor i vetëm.

#### Harta e regjistrit në Registry

| Ngjarja | Thirrja | Kush shkruan | Çfarë ruhet |
|---|---|---|---|
| Krijimi i lotit | **POST** → v1 | Fermeri / kooperativa | parcela, varieteti, data e korrjes, pesticidet |
| Rezultati i laboratorit | **PUT** → v2 | Laboratori (nr. akreditimi) | SHA-256 i PDF-së, vlerat OTA/pesticide/nikel |
| Bluarja / paketimi | **PUT** → v3 | Paketuesi | GTIN 381, data, sasia |
| Dërgesa | **PUT** → v4 | Eksportuesi | destinacioni, nr. i dërgesës |
| Refuzimi / tërheqja | **PUT** → v5 | Roli AUV (në demo: i simuluar) | "REFUZUAR/TËRHEQUR", ref. RASFF |

QR-ja vihet në etiketë si GS1 Digital Link dhe të çon te TAR-i. Checksum-i verifikohet te klienti me SHA-256.

#### Përdoruesi, blerësi dhe kontakti i parë brenda 9 ditëve

Asnjë nga kontaktet nuk është verifikuar. Të gjithë duhen telefonuar. **Oda Ekonomike e Kosovës** është kanali më i natyrshëm, sepse lëshon kodet 381 dhe mund t'u ofrojë anëtarëve "pasaportën pas barkodit". **Shoqata e Prodhuesve të Kosovës (Kushtrim Ajvazi)** mund të japë një letër mbështetjeje. **KB Krusha (Fahrije Hoti)** po instalon një linjë ajvari që pjek deri në 1.500 kg spec në orë ⚠️ ([Swisscontact](https://www.swisscontact.org/en/news/kb-krusha-in-kosovo-increases-production-capacities)) dhe është përdoruesja më e mirë pilot. Blerësi është eksportuesi, që paguan për çdo lot, ose Oda, që e paketon shërbimin bashkë me anëtarësinë 381. Kontakti i parë: një telefonatë me KB Krushën ose me Odën në ditën e parë.

#### Skenari i demos (2 minuta)

Fermeri krijon TAR-in e lotit (POST). Laboratori ngarkon PDF-në me rezultatin për ochratoxin (PUT v2, hash on-chain). Paketuesi bën PUT v3 dhe printohet QR-ja me një GTIN të stilit 381. Importuesi skanon QR-në dhe sheh tri versione me checksum të gjelbër. Simulohet një alarm RASFF: roli AUV bën PUT v4 "REFUZUAR/TËRHEQUR", QR-ja tani shfaq një shirit të kuq, por v1 deri v3 lexohen ende. Në fund, testi i manipulimit: ndryshohet PDF-ja dhe sistemi tregon mospërputhje të checksum-it.

#### Plani i ndërtimit (~5 ditë)

Dita 1: klienti i API-së dhe modeli i lotit. Dita 2: ndërfaqet për katër rolet (fermer, laborator, paketues, AUV). Dita 3: gjenerimi i QR-së dhe faqja publike e skanimit. Dita 4: verifikimi i SHA-256 te klienti, shiriti i tërheqjes dhe të dhënat e demos me referencat reale RASFF. Dita 5: videoja dhe përmirësimet e fundit. Fizibiliteti është i lartë, me një faqe të thjeshtë React/Next.

#### Rreziqet, kundërshtimi më i fortë dhe rezervat

Rreziqet kryesore janë katër. Kontaktet janë larg Mitrovicës dhe të pakonfirmuara. Nuk dihet cilat laboratorë në Kosovë janë të akredituar për ochratoxin A ose për analiza shumë-mbetjesh. Burimi kryesor RASFF është një agregues. Faqet e AUV-së janë vetëm fragmente.

**Kundërshtimi më i fortë:** "Një laborator ose fermer i pandershëm mund të fusë të dhëna të rreme, sepse blockchain-i nuk i bën të dhënat të vërteta." **Përgjigjja:** Pasaporta nuk i bën të dhënat të vërteta. I bën ato **të përgjegjshme dhe të pandryshueshme pas faktit**. Çdo version nënshkruhet nga një rol me emër (me numrin e akreditimit të laboratorit), dhe rezultatet e kufirit ose të AUV-së shtohen kundrejt tij. Kështu mospërputhja midis laboratorit para dërgesës dhe kufirit të BE-së provohet dhe i ngarkohet një aktori.

**Rezerva 1, "HerbPass"**, është pasaportë për çajrat dhe bimët organike të mbledhura në natyrë. Provat: RASFF 2025.10366 për lule lulëkuqeje "organike" nga Kosova me mbetje pesticidesh, si captan dhe chlorpyrifos, plus pesë substanca të tjera ✅ ([fruit-risk tracker](https://rasff.fruit-risk.com/detail/kosovo.html)). Organika u rrit nga 2 SME në vitin 2017 në mbi 40 në vitin 2022 ⚠️ ([Swisscontact PPSE](https://www.swisscontact.org/_Resources/Persistent/9/5/8/a/958a2a60069af4751574664de6b3799a15607ece/PPSE_Final_Case%20study_organic%20certification%20%282%29.pdf)). Rreziku: certifikatat organike ekzistojnë tashmë në TRACES të BE-së. Përgjigjja: TRACES nuk lidh provat e laboratorit për çdo lot me zonën e mbledhjes. **Rezerva 2, "PestPass"**, është pasaportë për paketimet e pesticideve. Dhimbja është e fortë: një hetim në shkurt 2026 për pesticide të paraqitura si biocide ⚠️ ([Kosovo Online](https://www.kosovo-online.com/vesti/drustvo/durmisi-pokrenuta-istrada-u-vezi-sa-uvozom-i-upotrebom-biocida-i-pesticida-6-2-2026)). Por regjistrin e parë duhet ta krijojë ministria, që nuk arrihet dot në 9 ditë. Mjalta nuk rekomandohet, sepse nuk u gjet asnjë incident i dokumentuar në Kosovë në 2025-2026.

### C3: toka shtetërore me vlerë 12 milionë euro kaloi me një aktgjykim që nuk ekzistonte

#### Problemi i dokumentuar (2025-2026)

Problemi më i fortë i integritetit në Kosovë në 2025-2026 nuk është një sulm kibernetik klasik. Raportimi për sulmet DDoS dhe deface-imet në këtë periudhë është i hollë. Problemi i vërtetë janë **dokumentet e falsifikuara me të cilat kalohet pronësia e tokës**. Në Veternik/Çagllavicë, një aktgjykim i rremë "këmbeu" **3,92 ha tokë shtetërore me vlerë rreth EUR 12M**, dhe grupi fitoi të paktën EUR 2M. Gjykata Themelore e Prizrenit thotë se aktgjykimi nuk ekzistoi kurrë në arkivat e saj. Kadastri thotë se origjinalet "humbën në zjarrin e 2007". Arkivi Shtetëror kishte vetëm një shënim regjistri me numër lënde bosh dhe një aneks të pazakontë, që sipas artikullit **"ka gjasë të jetë shtuar më vonë"**. Komuna e refuzoi regjistrimin dy herë, por në vitin 2022 **Agjencia Kadastrale e Kosovës e aprovoi në ankesë** ✅ ([Prishtina Insight](https://prishtinainsight.com/fraud-and-institutional-neglect-enabled-12-million-euro-property-heist-in-prishtina-mag/)). Më 16 korrik 2025, prokuroria bastisi **AKK-në dhe Agjencinë Shtetërore të Arkivave**, dhe u arrestuan pesë persona ✅ ([Prishtina Insight](https://prishtinainsight.com/five-arrested-in-kosovo-over-illegal-transfer-of-public-land-after-kallxo-investigation/)). Më 2 nëntor 2025, policia shkatërroi një rrjet që falsifikonte dokumente për të kaluar tokë të menaxhuar nga **AKP-ja** në duar private. Ndër sendet e sekuestruara ishin **pesë makina shkrimi të vjetra**, që tregojnë se fabrikoheshin dokumente "të vjetra" ✅ ([Policia e Kosovës](https://www.kosovopolice.com/en/state-property-forgery-network-busted-evidence-and-weapons-seized/)). Më 19 shkurt 2026, katër persona përdorën një pasaportë serbe të falsifikuar dhe një "pronar" të rremë për të shitur një pronë **përmes noterit**. Blerësi pagoi **EUR 1.578.180** ✅ ([Policia e Kosovës](https://www.kosovopolice.com/en/four-persons-arrested-under-the-suspicion-of-fraud-forgery-of-documents-and-legalization-of-false-content/)). AKK-ja ofron mbi 10 shërbime përmes e-Kosovës, por nuk u gjet asnjë kontroll publik i autenticitetit me QR ⚠️ ([AKK](https://akk.rks-gov.net/en/produkte)).

Të gjitha rastet kanë të njëjtën rrënjë. Kur një dokument "del nga arkivi", **askush nuk mund të kontrollojë nëse ai ekzistonte te lëshuesi para një date të caktuar**. Ky është problem prejardhjeje dhe historie, dhe versionimi me checksum on-chain i përshtatet drejtpërdrejt.

#### Pala e pabesueshme dhe kush shkruan të parin

Palët e pabesueshme janë avokatët që paraqesin aktgjykime të falsifikuara, personat që hiqen si pronarë me ID të rreme para noterit, dhe ndoshta njerëz brenda institucioneve. **Regjistrin e parë e krijon lëshuesi, jo aplikanti:** regjistri i gjykatës, arkivi, njësia e tokave të AKP-së ose noteri, në momentin e lëshimit ose të digjitalizimit. Avokati ose aplikanti nuk shkruan kurrë në regjistër.

#### Pse versionimi dhe blockchain-i, dhe jo mjetet standarde

Një ruajtje WORM ose databaza e AKK-së kontrollohet nga i njëjti institucion që u bastis nga prokuroria. Checksum-in on-chain e mban një palë e tretë, dhe institucioni nuk mund ta rishkruajë në heshtje. Vulat kohore RFC 3161 provojnë që një skedar ekzistonte në kohën T, por nuk japin historinë e versioneve për çdo parcelë që e lexojnë noterët, bankat dhe gjykatat. Gjithashtu, falsifikuesi thjesht nuk e paraqet token-in. Kufiri duhet thënë ndershmërisht: **regjistri nuk mund ta vërtetojë letrën ekzistuese të viteve 1960 ose 1976**. Vlera e tij është te fotografia bazë e inventarit të arkivit që nga sot, sepse një dokument i vjetër "i gjetur rishtazi" që mungon në të merr flamur të kuq, si dhe te çdo dokument i lëshuar nga sot e tutje.

#### Harta e regjistrit në Registry

| Objekti | Thirrja | Kush shkruan | Kuptimi |
|---|---|---|---|
| Dosja e parcelës | **POST** → v1 | Kadastri komunal / AKK | checksum i certifikatës, i dokumenteve mbështetëse dhe i referencave të arkivit |
| Transferim, hipotekë, korrigjim | **PUT** → v2, v3… | Noteri / AKK / banka | zinxhiri i plotë i pronësisë mbetet i lexueshëm |
| Faqja e inventarit të arkivit (ose libri i regjistrit) | **POST** → v1 | Arkivi | fotografia bazë, dhjetor 2026 |
| Aneks i shtuar më vonë | **PUT** → v2 | Arkivi | shfaqet si "v2, shtuar më [data]" |

Kontrolli i noterit funksionon kështu: noteri hedh PDF-në, aplikacioni llogarit SHA-256 lokalisht dhe e krahason me regjistrin. **E gjelbër** do të thotë se përputhet me versionin N, të lëshuar nga X në datën Y. **E verdhë** do të thotë se regjistri ekziston, por një version më i ri e ka zëvendësuar. **E kuqe** do të thotë se nuk ka regjistër, ose se regjistri u shfaq vetëm pasi nisi mosmarrëveshja apo kërkesa për transferim. Në zinxhir ruhen vetëm checksum-e, ID e parcelës dhe kodi i lëshuesit, në përputhje me AIP-në dhe ligjin për mbrojtjen e të dhënave. Nëse Compellio-ja kushton për çdo TAR, ruani një TAR për çdo libër regjistri me manifest faqesh.

#### Përdoruesi, blerësi dhe kontakti i parë brenda 9 ditëve

Përdoruesit janë noterët dhe nëpunësit e kadastrit, duke nisur nga **Drejtoria e Kadastrit në Komunën e Mitrovicës**. Blerësit, renditur sipas realizmit: (1) **Oda e Noterëve të Kosovës**, sepse noterët mbajnë përgjegjësi kur noterizojnë një shitje të falsifikuar, dhe rasti i EUR 1,58M kaloi pikërisht përmes noterit; (2) **bankat që japin hipoteka**, përmes Shoqatës së Bankave të Kosovës; (3) **AKP-ja**, që ka humbur tokë shtetërore dy herë; (4) AKK-ja si pronare afatgjatë. Modeli i biznesit: noterët dhe bankat paguajnë EUR 1-2 për çdo kontroll, ndërsa lëshuesit regjistrojnë falas. **Kontakti i parë: vizitoni personalisht një noter në Mitrovicë** për të konfirmuar si e kontrollojnë sot aktgjykimet dhe certifikatat (kjo ende nuk dihet) dhe për të kërkuar një letër interesi. Pastaj dërgoni email për takim te AKP-ja dhe AKK-ja.

#### Skenari i demos (2 minuta)

**0:00** Titulli i Veternikut: tokë me vlerë EUR 12M, një aktgjykim që "nuk ekzistoi kurrë", një aneks "i shtuar më vonë". **0:20** Nëpunësi i arkivit skanon faqen 47 të regjistrit dhe bën POST si TAR v1 (bazë, dhjetor 2026), me checksum-in on-chain në ekran. **0:45** Noteri ngarkon një certifikatë të vërtetë dhe del e gjelbër: v1, lëshuar nga Kadastri Mitrovicë. **1:05** Një njeri nga brenda shton një aneks në faqen 47 dhe bën PUT v2. Historia publike tregon "v2 shtuar 2026-12-10", dhe dallimi në metadata e bën të dukshme shtesën e vonshme. **1:25** Mashtruesi i jep noterit një "aktgjykim të vitit 1976" të shtypur me makinë shkrimi. Hash-i i tij nuk gjendet në asnjë TAR të gjykatës, ndaj del i kuq: "nuk ka regjistër te lëshuesi, kërkoni konfirmim nga gjykata". **1:45** Afati kohor i parcelës (v1, v2, v3: shitje, hipotekë) dhe banka sheh të gjithë zinxhirin para se të japë kredi.

#### Plani i ndërtimit (~5 ditë)

Dita 1: klienti i API-së (POST/PUT/GET versionesh). Dita 2: hash-imi dhe ndërfaqja e ngarkimit, me hash-im vetëm te klienti. Dita 3: pamja e verifikimit me të gjelbër, të verdhë dhe të kuqe. Dita 4: afati kohor i versioneve, pamja e dallimeve dhe të dhënat e demos. Dita 5: përmirësimet e fundit, videoja dhe pitch-i.

#### Rreziqet, kundërshtimi më i fortë dhe rezervat

**Kundërshtimi më i fortë:** "AKK-ja e ka tashmë një kadastër digjital, pse duhet ky?" **Përgjigjja:** Regjistrimi i Veternikut u aprovua **nga vetë AKK-ja në ankesë**, dhe prokuroria e bastisi AKK-në. Problemi nuk është digjitalizimi. Problemi është se asgjë jashtë institucionit nuk provon si dukeshin regjistrat e tij më parë. Ne nuk e zëvendësojmë AKK-në. U japim AKK-së, gjykatave dhe noterëve një shtresë prove të jashtme me versione. Për argumentin "garbage in": një nëpunës i korruptuar mund të regjistrojë një falsifikim, por emri dhe data e tij mbeten përgjithmonë në histori. Për dokumentet e vjetra: pajtohemi që nuk mbulohen, dhe zgjidhja e pjesshme është fotografia bazë e inventarit. Rreziku tjetër është që asnjë institucion nuk do të nënshkruajë brenda 9 ditëve, ndaj mbështetuni te letra e një noteri ose e një agjencie patundshmërish. Prapavija e ekipit në kontabilitet është avantazh në argumentin për bankat dhe kolateralin.

**Rezerva 1, "Inventari i Tokës Shtetërore"**: AKP-ja regjistron një TAR për çdo parcelë shtetërore që menaxhon dhe ofron një kërkim publik "a është kjo tokë shtetërore?". Kjo mbron blerësit e mashtruar në të dy rastet e 2025. Dobësia: ka vetëm një blerës, që është i ngadaltë. **Rezerva 2, "Pamja e Provës"**, është zinxhir ruajtjeje për pamjet CCTV dhe body-cam. Në janar 2026, pamjet CCTV të sekuestruara pranë Mitrovicës hodhën poshtë akuzat për dhunë policore ⚠️ ([Prishtina Insight](https://prishtinainsight.com/security-camera-footage-debunks-claims-of-police-violence-in-north-kosovo-mag/)). Megjithatë, nuk u gjet asnjë rast i 2025-2026 me pamje të manipuluara, dhe ideja është afër idesë së përjashtuar për "origjinalet kundër deepfake".

#### Mbivendosja me ArkivSeal dhe çfarë i dallon

"Gjurma e Pronës" mbivendoset pjesërisht me idenë e mëparshme të ekipit, **ArkivSeal**, që u la si "ndoshta". ArkivSeal "ngrinte" përmbajtjen e kutive të arkivit: një fotografi checksum-esh që provon se çfarë kishte në një kuti ose dosje në një datë. Kjo pjesë jeton brenda Gjurmës së Pronës si TAR-i i faqes së inventarit, i cili kap modelin e aneksit "të shtuar më vonë". Dallimi është në dy gjëra që ArkivSeal nuk i kishte. E para, **zinxhiri i pronësisë për çdo parcelë**: një TAR për parcelë, ku çdo shitje, hipotekë ose korrigjim është PUT, kështu që noteri dhe banka shohin historinë e plotë të titullit, jo vetëm gjendjen e një kutie. E dyta, **kontrolli i noterit në pikën e transaksionit**: verifikimi i gjelbër, i verdhë ose i kuq ndodh pikërisht atje ku u kryen mashtrimet e Veternikut dhe të shkurtit 2026, dhe pikërisht aty ka një blerës që paguan (noterët dhe bankat). ArkivSeal ishte mjet ruajtjeje pasiv për arkivin. Gjurma e Pronës është mjet vendimmarrjeje aktiv për transaksionin. Nëse juria e njeh ArkivSeal-in, tregojeni hapur si një nga dy shtresat e idesë së re.

### Renditja: Dosja e Kandidatit fiton te përdoruesi, Gjurma e Pronës te ndikimi

| Kriteri | C1 Dosja e Gjallë e Kandidatit | C2 SpecPass | C3 Gjurma e Pronës |
|---|---|---|---|
| Forca e provave 2025-2026 | E lartë (PATENTA, Mitrovicë, K2.0; disa ⚠️) | E lartë (4 RASFF, GS1 381 ✅) | Shumë e lartë (3+ raste, EUR 1,6M–12M, ✅) |
| Përdorimi i Registry-së (70%) | Shumë i mirë: shumë PUT, revokim, anomali | Shumë i mirë: shumë role, tërheqje, QR | Shumë i mirë: zinxhir parcele + inventar, e kuqe/e verdhë/e gjelbër |
| Pala e parë jo e dyshuar | E pjesshme (shkolla + konfirmimi i kandidatit) | Po (fermeri/laboratori, jo eksportuesi) | Po (lëshuesi, jo aplikanti) |
| Përdorues/blerës në 9 ditë (30%) | **Më i lehti**: autoshkollë në Mitrovicë | I vështirë: kontakte larg, të paverifikuara | I mirë: noter në Mitrovicë |
| Rreziku politik/ligjor | Mesatar (të dhëna personale) | Mesatar (shpifje, laboratorë) | I lartë (institucione nën hetim) |
| Fizibiliteti i ndërtimit në ~5 ditë | I lartë | I lartë | I lartë |
| **Renditja** | **1** | **3** | **2** |

### Përfundim

Model i përbashkët del nga të tria idetë: në Kosovë, mashtrimi nuk ndodh te dokumenti përfundimtar (karta, barkodi, certifikata e pronës). Ndodh te **historia që e mbështet atë**: orët e mësimit, rezultati i laboratorit para dërgesës, aneksi i arkivit. Kjo është pikërisht ajo që Registry-a me PUT-e të versionuara e bën të dukshme, ndaj argumenti para jurisë duhet të jetë "ne nuk provojmë të vërtetën, ne heqim mundësinë për ta rishkruar historinë". Për sa i përket zgjedhjes, fituesi në letër (C3, me provat më të forta) nuk përkon me fituesin praktik (C1, me përdoruesin më të afërt). Me 30% të pikëve që varen nga një përdorues dhe blerës real, ekipi duhet të vendosë sipas asaj se cila derë hapet këtë javë. Hapi më i mençur për sot dhe nesër është të vizitohen paralelisht një autoshkollë dhe një noter në Mitrovicë, dhe të ndërtohet ideja që merr e para letrën e interesit.


---

Shënimet e plota të kërkimit (burimet një nga një): [TRINGA-burimet/](TRINGA-burimet/).
