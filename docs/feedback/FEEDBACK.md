# BlockJump OIC 2026: Feedback dhe ide

26 Nëntor 2026 · Feedback për punën e Voca-s, nga Zoje (me ndihmën e Claude)

> **Përditësim pas kërkimit të thellë:** rekomandimi kryesor tani është **Pastër (C2)**, me **kontrollin e dosjes së tenderit (C1)** si rezervë dhe OraZero (C3) të tretën. Arsyet dhe burimet janë te [RAPORTI.md](RAPORTI.md). Seksioni "Idetë, një nga një" më poshtë ishte shkruar para kërkimit dhe është përditësuar.

## Përmbledhje

Voca ka bërë kërkim të fortë, por **kodi nuk ka nisur ende**, e kanë mbetur 17 ditë deri në afatin e 13 Dhjetorit (23:59). Në repo ka një commit (26 Nëntor, 10:50), një degë (`main`), asnjë PR dhe 5 dokumente:

| Dokumenti | Çka ka brenda |
| --- | --- |
| README.md | Rregullat e garës, 3 sfidat, afatet, pikët (70% PoC që punon, 30% user dhe blerës real) |
| docs/REGISTRY.md | Si punon Compellio Registry lokal, dhe çka nuk punon si në dokumentacion |
| docs/RESEARCH.md | Kërkimi për secilën sfidë, rastet reale në Kosovë, burimet dhe pikët për çdo ide |
| docs/IDEAS.md | Shortlista: Valid on that date, Pastër, StafiKyç, plus idetë e hedhura |
| docs/ORAZERO.md | Plani i plotë për C3 (ora e incidenteve për bankat) |

Ekipi: Voca, Zoje, Tringa, Arian.

## Çka është mirë

Kërkimi është një bazë e fortë për raportin 4-faqësh, e nuk duhet ta bëjmë prapë.

- **I ndërshëm me burimet.** Çdo fakt ka shënjë (✅ lexuar, ⚠️ vetëm snippet, ❓ pa konfirmuar), dhe rastet e mashtrimit janë shënuar si akuza.
- **Raste reale nga Kosova.** Diplomat e Prizrenit (~1,679), tenderi i Suharekës (€490k), rregullorja e BQK-së me afatin 4-orësh, kontrollet e AUV-së në qumësht. Kjo e mbulon direkt 30% të pikëve.
- **Zbulimi te Registry.** Voca e ka lexuar kodin burimor (v0.0.7) dhe ka gjetur që `sd`, `DELETE` dhe `find` në versionin lokal nuk punojnë si në dokumentacion. Kjo na shpëton nga një demo që do të dështonte para jurisë.
- **Mendon si juria.** Çdo ide ka "pse blockchain", "kush paguan", "kush është pala që s'besohet" dhe një përgjigje për pyetjen e vështirë të jurisë.
- **Demo të planifikuara.** Ka skenar 2-minutësh për secilën ide kryesore, me momentin "e kuqe" kur dikush e ndryshon një dokument.
- **I vrarë idetë e dobëta me arsye.** P.sh. TezaLog (një tezë e blerë kalon), vota zgjedhore (mashtruesi e bën regjistrimin e parë).

## Çka duhet me u rregullu

Problemi kryesor është koha: 70% e pikëve vjen nga një PoC që punon, e ne kemi 0 rreshta kod dhe provime më 5 e 8 Dhjetor.

1. **Dokumentet kundërshtojnë njëra-tjetrën.** IDEAS.md i jep Pastër-it 82 pikë dhe StafiKyç-it 78, më shumë se "Valid on that date" (79). README dhe RESEARCH.md ende rekomandojnë "Valid on that date", e Pastër-i nuk përmendet fare në RESEARCH.md.
2. **Rekomandimi nuk përputhet me shanset që vetë i ka shkruar.** Top 3: 35-45% për "Valid on that date", 40-50% për OraZero. Arsyeja kryesore ("C1 është më e mbushura") është një hamendje pa të dhëna, siç e thotë vetë.
3. **Vendimi më 3 Dhjetor vjen shumë vonë.** Pas 3 Dhjetorit mbesin 10 ditë, me dy provime dhe build freeze më 10 Dhjetor.
4. **Testi i Registry-t nuk është bërë.** Gjithçka (checksum, version numbers, Shadownet) është lexuar në kod, jo provuar. Ky test merr ~1 orë dhe duhet të bëhet i pari.
5. **Letrat e interesit nuk janë nisur.** Plani thotë 15 kërkesa deri në 27 Nëntor, dhe ato janë 30% e pikëve.
6. **Shumë ide, pak fokus.** 3 sfida, 13 ide të vlerësuara. Juria shikon vetëm një.
7. **Pyetjet për Discord nuk janë bërë.** A bën UMIB, a testojnë Registry lokal apo hosted, a mund të ndërrohet sfida pas aplikimit.
8. **Dokumentet janë në anglisht dhe të dendura.** Raporti final është max 4 faqe, kështu që duhet një version shumë më i shkurtë për idenë që zgjedhim.

## Idetë, një nga një

Rekomandimi pas kërkimit: **Pastër (C2)**, me **kontrollin e dosjes së tenderit (C1)** si rezervë. Pikët janë të Voca-s ("Build" = 70%, "Adopt" = 30%), përveç idesë së re që nuk është vlerësuar ende.

| # | Ideja | Sfida | Pikët e Voca-s | Vlerësimi ynë |
| --- | --- | --- | --- | --- |
| 1 | Pastër | C2 | 82 | E para (pas kërkimit) |
| 2 | Kontrolli i dosjes së tenderit (e re, bashkon 1A + CertPass + StafiKyç) | C1 | e pavlerësuar | Rezerva |
| 3 | OraZero | C3 | 74 | E treta |
| 4 | Valid on that date | C1 | 79 | Baza e #2 |
| 5 | StafiKyç | C1 | 78 | Futet te #2 |
| 6 | CertPass | C2 | 72 | Futet te #1 (rezultati i AUV-së si certifikatë) |
| 7 | ReleaseSeal | C3 | 66 | Vetëm nëse firmat IT përgjigjen të parat |

### 1. Pastër (C2)

- **Çka është:** pasaportë që dëshmon që djathi apo kosi është bërë me qumësht të freskët kosovar, jo me pluhur qumështi ose vaj palme. Çdo seri është një TAR; pranimi nga fermat, blerjet e inputeve, bilanci i litrave dhe rezultati i AUV-së shtohen si versione me `PUT`.
- **Pse vlen:** AUV gjeti 93 mospërputhje në 495 mostra (46 me vaj palme); MINTI/CIMS tërhoqi 5,278 njësi më 12 Gusht 2026; paketa e ministrisë ndalon përzierjen e qumështit të freskët, por mejeria s'ka mjet me e dëshmu. Demo vizuale ("2,500 L hyrë, 4,000 L duhen, e kuqe"), skanim me barkodin 381 të Kosovës, dhe C2 ndoshta ka më pak konkurrencë.
- **Rreziku:** mejeritë s'duan t'i ndajnë sasitë, dhe ato që mashtrojnë s'do të bashkohen. Kompanitë e përmendura nga AUV janë gjetje të AUV-së, disa të kundërshtuara, jo mashtrues të provuar.
- **Letra:** SHQPK (shoqata e fermerëve), një mejeri e pastër (p.sh. Lactalis SHPK), Shoqata e Prodhuesve të Kosovës, një zinxhir shitjeje.

### 2. Kontrolli i dosjes së tenderit (C1)

- **Çka është:** komisioni komunal i prokurimit skanon çdo dokument në dosjen e ofertuesit (ISO, trajnim, licencë e inxhinierit, marrëveshje bashkëpunimi) dhe merr përgjigjen: *a ishte valid ky dokument dhe ky lëshues në ditën e afatit të ofertës?*
- **Pse vlen:** një motor (versionet e `ISSUER` + `CERT` në Registry) për shumë lloje dokumentesh. Rasti i Suharekës (€490k, certifikata e pezulluar 1-23 Tetor, QR thoshte "Valid", ende në OSHP) dhe Mitrovica e Jugut (Grand Construction e përjashtuar për marrëveshje të falsifikuar) e tregojnë problemin.
- **Rreziku:** C1 ka gjasë të jetë më e mbushura dhe blerësit publikë lëvizin ngadalë. Certifikuesit e ISO janë kryesisht të huaj; në demo ekipi luan rolin e tyre.
- **Letra:** zyra e prokurimit të Mitrovicës së Jugut, RIGCERT ose një qendër e akredituar nga AKK, D+ si mbështetës.

### 3. OraZero (C3)

- **Çka është:** orë incidentesh për bankat dhe institucionet financiare, që askush s'mund ta kthejë mbrapa. BQK e kontrollon vetë afatin 4-orësh pa parë të dhënat e klientëve.
- **Pse vlen:** neni 31(10) i rregullores së BQK-së (4h/72h/30 ditë, nga 1 Qershori 2026) është konfirmuar nga teksti; rregullorja B18 kërkon që log-et të mbrohen nga ndryshimi.
- **Rreziku:** blerësi më i vështiri me u arrit (asnjë CISO me emër), juria mund të thotë "SIEM/WORM/RFC 3161 mjafton", dhe C3 mund të tërheqë kompani IT.

### 4. Valid on that date (C1)

- **Çka është:** certifikata trajnimesh plus historia e akreditimit të qendrës. E gjelbër = valid, e kuqe = e falsifikuar, portokalli = e regjistruar më vonë se data që thotë.
- **Vlerësimi:** është baza teknike e #2.

### 5. StafiKyç (C1)

- **Çka është:** në tendera, inxhinieri e konfirmon me çelësin e vet që punon për këtë ofertues, dhe klientët e kaluar i nënshkruajnë referencat.
- **Vlerësimi:** modul i mirë brenda #2, por vetëm nuk mjafton sepse nuk e kërkon ligji.

### 6. CertPass (C2)

- **Çka është:** pasaportë produkti ku certifikatat e testimit vijnë nga regjistri i vetë certifikuesit.
- **Vlerësimi:** futet si veçori brenda Pastër-it (rezultati i laboratorit të AUV-së).

### 7. ReleaseSeal (C3)

- **Çka është:** dëshmi e çdo release-i të softuerit për firmat IT që eksportojnë në BE.
- **Pse vlen:** letrat janë më të lehtat për ne si studentë (firmat IT + STIKK).
- **Rreziku:** Sigstore Rekor e bën tashmë pjesën kryesore, falas.

## Hapat e ardhshëm

Vendimin për idenë e marrim këtë fundjavë (28-29 Nëntor), jo më 3 Dhjetor. Ndarja e punës më poshtë është propozim, ta ndryshojmë së bashku.

- [ ] Sot: ngritja e Registry-t në Docker dhe testi i ditës së parë (`find`, `sd`, `DELETE`, checksum, Shadownet). Fiksoni digest-in e imazhit Docker. Propozim: Voca
- [ ] Sot: pyetjet në Discord (UMIB/kompanitë lejohen, afati 13 apo 16 Dhjetor, Registry lokal apo hosted, ndërrimi i sfidës, kodi i vjetër). Propozim: Zoje
- [ ] Nesër (27 Nëntor): 10-15 letra interesi për dy idetë kryesore, paralelisht. Propozim: Tringa dhe Arian
- [ ] 28-29 Nëntor: zgjedhja e idesë dhe aplikimi
- [ ] 30 Nëntor - 10 Dhjetor: ndërtimi i PoC (versionim me `PUT` + verifikues JCS + SHA-256 në shfletues, në Shadownet)
- [ ] 11-12 Dhjetor: raporti 4-faqësh dhe videoja 2-minutëshe
- [ ] 13 Dhjetor, para 23:59: dorëzimi
