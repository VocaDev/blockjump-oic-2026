# Ndërtoni Pastër, mbani tenderin si rezervë

Rekomandimi ynë është që ekipi (Voca, Zoje, Tringa, Arian) të garojë në **C2, me Pastër, pasaportën e qumështit të freskët**, dhe ta mbajë **kontrollin e certifikatave në dosjen e tenderit (C1)** si rezervë të gatshme. Pastër ka dëshminë më të freskët dhe më zyrtare: AUV analizoi **495 mostra dhe gjeti 93 mospërputhje, 46 prej tyre me vaj palme** ([Gazeta Kosova](https://www.gazetakosova.net/vita-abi-bylmeti-e-te-tjera-keto-jane-produktet-e-qumeshtit-ku-u-gjet-vaj-palme-i-padeklaruar/)). Ministria tha vetë se problemi është te përpunuesit dhe jo te fermat ([Zëri](https://zeri.info/aktuale/632379/muja-disa-perpunues-tradhtuan-fermeret-dhe-konsumatoret-auv-i-zbulon-vaj-palme-ne-disa-produkte-te-qumeshtit)). Ka edhe një mosmarrëveshje publike Vita–AUV, pikërisht ajo që zgjidh një regjistër që askush s'mund ta ndryshojë fshehurazi. Ideja ka gjithashtu blerës dhe nënshkrues realë që studentët i arrijnë brenda 17 ditëve: SHQPK, një qumështore që AUV e gjeti të pastër dhe Shoqata e Prodhuesve të Kosovës. Tenderi në C1 ka përputhjen teknike më elegante me Registry-n ("cili ishte statusi në ditën e afatit?"), si dhe një rast lokal në Mitrovicë. Por C1 ka gjasë të jetë kategoria më e mbushur, dhe blerësit publikë lëvizin ngadalë. OraZero në C3 ka bazën më të fortë ligjore (afatet 4h/72h/30 ditë të BQK-së), por blerësi i saj (CISO-t e bankave) është më i vështiri për t'u arritur, dhe C3 mund të tërheqë kompani IT si konkurrentë. Cilado ide të zgjidhet, 70% e pikëve vjen nga përdorimi i thellë i Registry API-së: versionimi me PUT, leximi i versioneve të vjetra dhe verifikimi i pavarur JCS + SHA-256 kundrejt checksum-it on-chain. Dorëzimi më i mirë do të jetë ai që e tregon këtë qartë në video.

## Rregullat e garës shpërblejnë thellësinë e API-së dhe një blerës me emër

Të tri sfidat kanë të njëjtin vlerësim: **70% fushëveprimi dhe funksionaliteti** (PoC funksionon, përdor Registry API-në siç duhet dhe përputhet me raportin) dhe **30% plani i adoptimit** (një përdorues dhe blerës real, si dhe një rrugë e besueshme për t'i arritur). Pa integrim me Registry API, ose pa raportin, repo-n dhe videon 2-minutëshe, dorëzimi nuk vlerësohet fare ([C2 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf)). Afati është **e diel, 13 dhjetor 2026, ora 23:59 CET**. Selection Day online është më 17 dhjetor dhe ceremonia më 18 dhjetor. Çmimet janë **€1,500 / €800 / €400 për secilën sfidë**. Ekipet kanë 2–5 anëtarë, që të gjithë banorë të regjistruar të Kosovës, dhe secili ekip zgjedh vetëm një sfidë ([Faqja zyrtare](https://kutia.net/block-jump-kosovo/open-innovation-challenges)). Nxjerrja e datave nga PDF-ja e C2 doli e ngatërruar dhe mund të lexohet si 16 dhjetor. Faqja zyrtare dhe C1 japin 13 dhjetorin, prandaj punoni me 13 dhjetorin.

Burimet nuk pajtohen për të drejtën e pjesëmarrjes. Briefet ua hapin garën edhe "startups, companies, public-sector teams" ([C1 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf)), ndërsa faqja zyrtare përmend vetëm të diplomuarit e BlockJump dhe studentët. Nëse kompanitë lejohen, konkurrenca më e fortë ka gjasë të jetë në C3, që është etiketuar për "IT companies". Kjo pyetje duhet bërë në Discord.

Ana teknike është e thjeshtë për t'u nisur, por dallimi bëhet te thellësia. Stack-u lokal ngrihet me `docker compose up -d` (API në localhost:8080, Swagger në /swagger). API-ja ka `POST /api/v1/TAR`, `GET /{id}`, `PUT /{id}` për version të ri dhe `GET /version/{id}:{n}`. Verifikimi bëhet me kanonikalizim JCS (RFC 8785), pastaj SHA-256 dhe krahasim me checksum-in on-chain ([Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)). Udhëzuesi thotë që TAR-et të regjistrohen **një nga një, jo paralelisht**, dhe që kalimi në Etherlink Shadownet (chain ID 127823) bëhet duke ndryshuar tri variabla mjedisi. Repo-ja DCAP.Web **nuk ka asnjë release** dhe imazhi Docker është `:latest` ([GitHub DCAP.Web](https://github.com/compellio/DCAP.Web); [releases](https://github.com/compellio/DCAP.Web/releases)). Sjellja mund të ndryshojë para afatit, prandaj fiksoni digest-in e imazhit që testoni dhe shënojeni në raport. Funksionet si find, selective disclosure (sd) dhe DELETE nuk janë të dokumentuara. Kontrollojini në Swagger para se të mbështeteni te to.

Përfundimi ynë nga këto rregulla: një POST i thjeshtë JSON nuk do të dallohet. Sinjali më bindës i "përdorimit të duhur" do të jetë një verifikues në shfletues që rillogarit vetë JCS + SHA-256, e krahason me vlerën on-chain për secilin version dhe tregon lidhjen në explorer-in e Shadownet. Edhe pjesa e 30% nuk thotë shprehimisht "letër interesi", por një letër nga një aktor real në Kosovë është prova më e fortë që mund të sjellë një ekip studentësh. Kjo përshtatet edhe me logjikën e financuesit: BlockJump është ndihmë zhvillimore luksemburgeze, 50% e bashkëfinancuar dhe e zbatuar nga LuxDev ([kutia.net BlockJump](https://kutia.net/block-jump-kosovo)).

## Pastër ka dëshminë më të freskët: 93 mospërputhje nga 495 mostra

Skandali i qumështit të vitit 2026 është i dokumentuar me të dhëna zyrtare. Fushata e AUV-së zgjati nga prilli deri në korrik 2026, dhe **mbi 91% e mospërputhjeve ishin përbërës të padeklaruar në etiketë** ([Zëri](https://zeri.info/aktuale/632379/muja-disa-perpunues-tradhtuan-fermeret-dhe-konsumatoret-auv-i-zbulon-vaj-palme-ne-disa-produkte-te-qumeshtit)). Më 12 gusht 2026, tetë ekipe të CIMS-it tërhoqën nga tregu **5,278 njësi të shtatë produkteve** në bazë të raporteve të AUV-së nr. 4942 dhe 5203 ([MINTI](https://minti.rks-gov.net/en/?p=214056)). Paketa e masave të ministrisë nuk e ndalon vajin e palmës ose qumështin pluhur. Ajo ndalon **përzierjen e qumështit të freskët** me inpute të tilla dhe e bën të detyrueshme etiketimin dhe kategorizimin. Paketa përfshin edhe analiza laboratorike në kufi për çdo import dhe akcizë për qumështin pluhur, fillimisht për 90 ditë ([Telegrafi](https://telegrafi.com/merret-vendimi-per-pakete-masash-per-mbrojtjen-e-tregut-te-qumeshtit-dhe-prodhimit-vendor/)). Dhimbja ekonomike është reale: çmimi i qumështit ra rreth 30% dhe "një sasi e konsiderueshme" mbeti e pambledhur ([Telegrafi](https://telegrafi.com/muja-takon-qumeshtaret-do-te-merren-masa-per-stabilizimin-e-tregut-te-qumeshtit/)).

Vendi ku hyn Pastër është i qartë. Asgjë publike sot nuk i lidh litrat që fermat dorëzojnë me litrat dhe produktet që del nga qumështorja. Rregulli i ri e detyron qumështoren ta *provojë* se nuk përzien, por nuk i jep asnjë mjet për ta bërë këtë. Si do të ishte PoC-ja:

- Çdo seri (batch) bëhet një TAR.
- Çdo ngjarje shtohet si version i ri me PUT, pa fshirë të vjetrat: pranimi i qumështit nga fermat, blerjet e qumështit pluhur ose të vajit, bilanci hyrje/dalje i litrave dhe rezultati laboratorik i AUV-së.
- Blerësi skanon barkodin GS1 me prefiksin **381**, që Kosova e mori në shkurt 2026 përmes Odës Ekonomike ([RFE/RL](https://www.rferl.org/a/kosovo-barcode-exports-made-in-kosovo/33681815.html)), dhe sheh historinë e verifikuar.

Mosmarrëveshja Vita–AUV e bën demonstrimin të prekshëm. Vita publikoi "analizat" e veta dhe AUV i kundërshtoi. Me Pastër, secila palë do të shihte të njëjtin regjistër të pandryshueshëm. Gjatë prezantimit, kompanitë që AUV i përmendi duhen trajtuar si **gjetje të AUV-së, disa të kundërshtuara**, jo si mashtrues të provuar.

Për letrat e interesit, pala e fermerëve është më e motivuara. **SHQPK (Shoqata e Prodhuesve të Qumështit të Kosovës)** u takua me ministrin dhe kërkon zgjidhje ([Telegrafi](https://telegrafi.com/muja-takon-qumeshtaret-do-te-merren-masa-per-stabilizimin-e-tregut-te-qumeshtit/)). Një qumështore e pastër ka arsye tregtare ta dojë "badge"-in: AUV raportoi se qumështi i **Lactalis SHPK** ishte pa vaj palme ([Gazeta Kosova](https://www.gazetakosova.net/vita-abi-bylmeti-e-te-tjera-keto-jane-produktet-e-qumeshtit-ku-u-gjet-vaj-palme-i-padeklaruar/)). **Shoqata e Prodhuesve të Kosovës (Kushtrim Ajvazi)** thotë publikisht se barkodet u lejojnë konsumatorëve të verifikojnë origjinën dhe përbërjen ([RFE/RL](https://www.rferl.org/a/kosovo-barcode-exports-made-in-kosovo/33681815.html)). Konkurrenca lokale duket e ulët. Nuk gjetëm asnjë ofrues kosovar të DPP-ve apo të gjurmueshmërisë me blockchain. Shembujt rajonalë janë pilotë të BE-së, si QualityChain ([EU CAP Network](https://eu-cap-network.ec.europa.eu/projects/practice-abstracts/qualitychain-revolutionizing-traceability-smes_en)).

Dobësitë duhen thënë hapur:

- **Lajmet nga shtatori deri në nëntor 2026 mungojnë.** Nuk dimë nëse paketa 90-ditore u zgjat, sa është akciza, apo nëse pati gjoba ose padi.
- Pasaporta është aq e ndershme sa të dhënat që hyjnë në të. Një qumështore mund të fshehë blerjet e qumështit pluhur. Përgjigjja e saktë është se Registry-ja nuk e pengon gënjeshtrën. Ajo e bën të pamundur ndryshimin e saj më vonë, dhe rezultati i AUV-së shtohet si version nga një palë e tretë.
- Pala e përpunuesve është e ndarë. Shoqata e Qumështarëve ankohet për trajtim të pabarabartë të vajit të palmës, pra një pjesë e saj e *mbron* përdorimin e tij ([Telegrafi](https://telegrafi.com/prodhuesit-vendor-produktet-me-vaj-palme-po-lejohen-te-importohen-por-ndalohen-te-prodhohen-ne-kosove/)).
- Compellio ka produktin e vet DPP për qëndrueshmërinë ([compellio.com](https://www.compellio.com/)). Pastër dallon nga ai sepse fokusohet te mashtrimi ushqimor lokal dhe te bilanci i litrave.

## Kontrolli i dosjes së tenderit zgjidh pyetjen "e vlefshme në cilën datë?"

C1 ka përputhjen teknike më të pastër me Registry-n. Rasti i ndriçimit publik në Suharekë (€490,000) e tregon problemin:

- RIGCERT thotë se i pezulloi certifikatat ISO të LCE SH.P.K. më 1 tetor 2026 dhe i riaktivizoi më 23 tetor.
- Komuna thotë se kontrolli me QR tregonte "Valid".
- Ankuesi thotë se regjistri tregonte "Suspended" më 21 tetor dhe se pezullimi daton qysh në gusht.

Ankesa është në OSHP, me status "Në proces" ([Rajoni](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/); [Urgjent](https://www.urgjent.com/komunat/dyshime-per-certifikata-te-pezulluara-tenderi-i-ndricimit-publik-ne-suhareke-perfundon-ne-oshp/)). Regjistri i lëshuesit tregon vetëm statusin e *sotëm*, prandaj askush nuk mund të provojë çfarë tregonte në ditën e afatit (29 shtator). Edhe IAF CertSearch tregon statusin aktual (Active, Suspended, Withdrawn, Expired), pa kërkim sipas një date të kaluar ([IAF CertSearch](https://support.iafcertsearch.org/verifiers/getting-started/certificate-verification-guide/understand-the-certification-status)). Me Registry-n, çdo ndryshim statusi bëhet version, dhe pyetja `status_at(dokument, data_e_afatit)` merr përgjigje të verifikueshme. Rasti duhet paraqitur si **i kontestuar**, jo si falsifikim.

Ligji e mbështet idenë, por nuk jep mjet. Neni 52(7) i Ligjit 04/L-042 i kërkon autoritetit kontraktues të "perform an effective check" kur dyshon, pa thënë si ([PPL consolidated](https://e-prokurimi.rks-gov.net/Home/Documents/Legislation/Ligjet/eng/PPL%20consolidated.pdf)). Monitorimi i D+ për 1 gusht 2025 – 31 mars 2026 numëron **33 kërkesa për diskualifikim në OSHP, nga të cilat u miratuan 14**, dhe kontrolli i statusit të operatorit "remains at contracting authorities' manual discretion" ([D+ PRB Monitoring Report](https://dplus.org/wp-content/uploads/2026/08/PRB_Monitoring_Report_ENG.pdf)). Disa kërkesa dështuan për mungesë provash. Rasti Interlab është i dobishëm si kundërshembull: prodhuesi kinez fillimisht e mohoi autorizimin dhe pastaj e konfirmoi si të vërtetë, kështu që OSHP e refuzoi diskualifikimin ([Veriu.info](https://veriu.info/falsifikim-ne-tenderin-e-shskuk-se-interlab-perjashtohet-pasi-dorezoi-dokument-te-rreme-nga-prodhuesi-kinez/)). Ky rast tregon pse duhen regjistra statusi të nënshkruar nga lëshuesi dhe jo email-e joformale.

Fushëveprimi duhet zgjeruar përtej ISO-së. Falsifikimet e provuara kanë të bëjnë kryesisht me **marrëveshje bashkëpunimi ose përdorimi të pajisjeve, autorizime prodhuesi dhe vërtetime tatimore**. Rasti më i afërt për UMIB-in është në Mitrovicën e Jugut. Lika Trade konfirmoi se marrëveshja e Grand Construction mbulonte vetëm një makineri, dhe OSHP e diskualifikoi kompaninë nga 27 korriku 2026 deri më 26 janar 2027 ([Rajoni](https://rajoni.org/tenderi-ne-mitrovice-oshp-e-fut-ne-liste-te-zeze-per-gjashte-muaj-kompanine-grand-construction-dyshohet-se-dorezoi-dokument-te-falsifikuar/)). Te Trepça, një vërtetim tatimor i ATK-së kishte të njëjtin numër serik me një tjetër ([Kallxo](https://kallxo.com/gjate/kompania-dyshohet-se-mashtroi-me-vertetimin-per-tatimet-ne-tenderin-e-hapur-nga-trepca-oshp-e-futi-ne-liste-te-zeze/)). Në Prizren, sipas akuzës, një qendër e paakredituar nga AKK lëshoi rreth **1,679 diploma profesionale**, të përdorura edhe "për të plotësuar kriteret në procedura prokurimi" ([Telegrafi](https://telegrafi.com/arrestohet-pronari-i-nje-qendre-ne-prizren-dyshohet-se-leshoi-1-679-diploma-false-dhe-perfitoi-rreth-500-mije-euro/)).

Rreziqet e C1:

- Blerësit publikë janë të ngadaltë.
- Vlera varet nga gatishmëria e lëshuesve për të publikuar ndryshimet e statusit.
- Nuk u verifikua nëse ka hyrë në fuqi një ligj i ri i prokurimit që zëvendëson 04/L-042. Numërimi i neneve duhet kontrolluar në krpp.rks-gov.net.
- **Rasti i tenderit të Universitetit të Prizrenit (€650k, ISO 45001 i falsifikuar) nuk u gjet.** Mos e citoni pa e lexuar origjinalin.

## OraZero ka ligjin më të fortë, por blerësin më të vështirë

Baza ligjore e OraZero u konfirmua nga teksti burimor. Rregullorja e BQK-së për sistemet e informacionit dhe rrezikun kibernetik zbatohet **nga 1 qershori 2026** për bankat, IMF-të, IFJB-të, siguruesit, fondet pensionale dhe operatorët e kriptos. Neni 31(10) kërkon njoftim te BQK-ja **brenda 4 orëve nga zbulimi**, raport të ndërmjetëm brenda 72 orëve dhe raport përfundimtar brenda 30 ditëve. Neni 32(1) kërkon "detailed records of the incident handling process" ([BQK ENG PDF](https://bqk-kos.org/wp-content/uploads/2025/09/ENG-Rregullore-per-sistemet-e-informacionit-1-1.pdf)). Aneksi 1 flet për "identifikim" dhe jo për "zbulim", dhe e mat afatin 72-orësh nga "ndodhja" e incidentit. Kjo paqartësi është pikërisht momenti që një FI do të donte ta provonte më vonë. Rregullorja B18 e 29 qershorit 2026 i shtrin rregullat edhe te institucionet e pagesave dhe të parasë elektronike. Ajo kërkon që log-et e përdoruesve të privilegjuar të jenë **"protected against unauthorized modification or deletion"**, me afat përshtatjeje rreth korrikut 2027 ([BQK B18](https://bqk-kos.org/wp-content/uploads/2026/07/B18.-RREG-PER-TIK-DHE-MENAXHIMIN-E-RREZKUT-TE-SIGURISE-29-06.pdf)). Versionet 4h, 72h dhe 30 ditë të raportit përputhen drejtpërdrejt me versionimin e TAR-it.

Problemi i OraZero është te 30% dhe te konkurrenca. Bankat e mëdha i përkasin grupeve të huaja dhe kanë SIEM/GRC. Një juri teknike do të pyesë menjëherë "pse jo RFC 3161, WORM ose Sigstore?". Përgjigjja e ndershme është se OraZero i plotëson këto mjete dhe nuk i zëvendëson. Ai u jep BQK-së dhe audituesve një provë të pavarur për *kur e dinte* FI-ja dhe se raportet nuk u rishkruan. Blerësit më realë janë institucionet e vogla: IMF-të, siguruesit, BKS dhe institucionet e reja të pagesave. Asnjë kontakt me emër nuk u verifikua. I vetmi aktor i konfirmuar është **Komiteti për Siguri Kibernetike i Shoqatës së Bankave të Kosovës**, që në 2025 vendosi t'i bashkohet platformës MISP ([DCAF 2026](https://www.dcaf.ch/sites/default/files/imce/ECA/DCAFYoungFaces2026-SaraDumani.pdf)). Sulmi ndaj BKS-së u pa vetëm si titull lajmi. Krahasimi me DORA (4h/72h/1 muaj) vjen nga njohuritë e përgjithshme dhe duhet verifikuar në [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2554/oj) para se të përdoret. Për një ekip studentësh që në 17 ditë duhet të gjejë një CISO të gatshëm të nënshkruajë, ky rrezik është më i madhi nga të tria idetë.

## Renditja: Pastër e para, tenderi rezervë, OraZero e treta

Tabela më poshtë krahason idetë drejtuese dhe alternativat më të mira. "Përputhja me Registry" tregon sa natyrshëm ideja përdor versionimin dhe verifikimin. "Letra brenda 17 ditëve" është vlerësimi ynë për sa realisht mund të merret një letër interesi.

| Rendi | Ideja (sfida) | Dëshmia e dhimbjes | Përputhja me Registry | Letra brenda 17 ditëve | Rreziku kryesor |
|---|---|---|---|---|---|
| 1 | **Pastër, qumësht i freskët (C2)** | E fortë, zyrtare, 2026 | Shumë e mirë (versione ngjarjesh dhe bilanc litrash) | E lartë (SHQPK, qumështore e pastër) | Mungojnë lajmet shtator–nëntor; të dhënat varen nga qumështorja |
| 2 | **Kontrolli i dosjes së tenderit (C1)**, i zgjeruar te çdo dokument i palës së tretë | E fortë (OSHP, D+, Suharekë, Mitrovicë) | Shkëlqyeshme (`status_at` data) | Mesatare (zyra e prokurimit, lëshues si RIGCERT) | C1 i mbushur; blerës publik i ngadaltë |
| 3 | **OraZero, ora e incidentit bankar (C3)** | Ligjore, shumë e fortë | Shkëlqyeshme (4h/72h/30d si versione) | E ulët (CISO pa kontakt të verifikuar) | Kompanitë IT si konkurrentë; kundërshtimi "SIEM/WORM" |
| 4 | Integriteti i diplomave dhe notave në UMIB (C3) | Mesatare (ekspozimi i NARIC-ut, 2025) | E mirë | Shumë e lartë (vetë UMIB) | Nuk u gjet rast konkret manipulimi notash |
| 5 | Certifikata profesionale të akredituara nga AKK (C1) | E fortë (Prizren, 1,679) | E mirë (lëshim, revokim) | Mesatare (qendra të akredituara) | Varet nga AKK; mbivendoset me AlmaMint |
| 6 | Ankorimi i arkivit dhe kadastrës (C3) | Shumë e fortë si histori (€12m) | E mirë | E ulët (qeveria; ndoshta noterët) | Falsifikim në letër, jo log digjital |

Disa ide të tjera ia vlen t'i keni parasysh. Alternativa më e mirë në C3 është **integriteti i diplomave dhe notave për UMIB**. Platforma NARIC e Ministrisë së Arsimit (rreth €200k) ishte jashtë funksionit nga marsi 2025 pas ekspozimit të të dhënave personale ([Prishtina Insight](https://prishtinainsight.com/kosovos-diploma-recognition-platform-offline-for-months-after-personal-data-breaches-mag/)), dhe vetë universiteti mund të nënshkruajë letrën shpejt. Dobësia e saj është se nuk gjetëm asnjë rast konkret të manipulimit të notave. Historia më e fortë në C3 është **kadastra dhe arkivi**: aksionet e 16 korrikut 2025 për një vendim gjyqësor të falsifikuar të vitit 1960, me tokë shtetërore me vlerë rreth €12m ([Prishtina Insight](https://prishtinainsight.com/five-arrested-in-kosovo-over-illegal-transfer-of-public-land-after-kallxo-investigation/)). Blerësi atje është shteti, pra i ngadaltë.

Në C1, **certifikatat profesionale të akredituara nga AKK** lidhen drejtpërdrejt me tenderin, sepse diplomat false të Prizrenit u përdorën edhe në prokurim. Një fushëveprim i kombinuar, "certifikatat e kualifikimit të stafit në dosjet e tenderit dhe në aplikimet për punë", mund të jetë versioni më i fortë i rezervës. Në C2, **CertPass** funksionon më mirë si veçori brenda Pastër: rezultati laboratorik i AUV-së publikohet nga regjistri i vetë AUV-së. Pasaporta për drurin sipas EUDR (afati 30 dhjetor 2026 për operatorët e mëdhenj dhe të mesëm) është e dobët për këtë ekip, sepse blerësi është importuesi në BE dhe deklarata e kujdesit të duhur shkon në sistemin e BE-së. Cilësia e karburantit ka të gjetur të Zyrës së Auditimit, por artikujt nuk kanë datë dhe nuk ka konsumator që skanon. Licencat shëndetësore kanë përputhje të mirë me versionimin (pezullime, rinovime), por provat janë kryesisht të vjetra dhe të para vetëm si fragmente.

## Plani për 17 ditët e mbetura

**Brenda 28 nëntorit**, ekipi duhet të vendosë përfundimisht për sfidën dhe të aplikojë, sepse lejohet vetëm një sfidë për ekip. Në të njëjtën kohë, shkruani në Discord ([discord.gg/HzqFk8MRv](https://discord.gg/HzqFk8MRv)) katër pyetje:

1. A lejohen kompanitë apo vetëm studentët?
2. A vlen 13 apo 16 dhjetori për C2?
3. Cili është kanali zyrtar i mbështetjes?
4. A ekzistojnë endpoint-et find, sd dhe DELETE?

Ngrini stack-un lokal, inspektoni Swagger-in dhe fiksoni digest-in e imazhit `ghcr.io/compellio/dcap-web`.

Një ndarje e mundshme e punës mes katër anëtarëve. Ia lëmë ekipit të vendosë kush merr çfarë:

- **Backend dhe Registry:** TAR Profile për serinë, POST, PUT për çdo ngjarje, radhë sekuenciale sepse regjistrimet paralele nuk lejohen, dhe kalimi në Shadownet me një portofol të ri dhe çelës në `.env` të injoruar nga git.
- **Verifikuesi dhe ndërfaqja:** skanim i barkodit, rillogaritje JCS + SHA-256 në shfletues, krahasim me çdo version on-chain dhe lidhje në explorer.
- **Terreni dhe letrat e interesit.**
- **Raporti 4-faqësh dhe videoja 2-minutëshe.**

Për Pastër, letrat e interesit duhen kërkuar sipas këtij rendi:

1. **SHQPK**, si përdorues dhe zë i fermerëve.
2. **Një qumështore e pastër**, si Lactalis SHPK ose një qumështore e vogël në rajonin Mitrovicë–Vushtrri, si blerësi që paguan për "badge"-in.
3. **Shoqata e Prodhuesve të Kosovës (Kushtrim Ajvazi)**, si aleat për skanimin.
4. **Një zinxhir shitjeje me pakicë**, si Viva Fresh, Interex, ETC ose Maxi. Nuk ka deklaratë publike të tyre për skandalin.

AUV-ja ose ministria mund të japin vetëm një mbështetje jodetyruese. Mos e llogaritni si blerës. Para se ta citoni bilancin e litrave si argument, kërkoni lajmet e shtator–nëntorit 2026 në Kallxo dhe Indeksonline, sidomos nëse paketa 90-ditore u zgjat.

Nëse ekipi kalon te rezerva C1, letrat e interesit janë:

1. **Zyra e prokurimit të Komunës së Mitrovicës së Jugut**, ku mund të shkoni personalisht si studentë të UMIB-it.
2. **Një lëshues**, si RIGCERT (që u përgjigjet gazetarëve) ose një qendër trajnimi e akredituar nga AKK.
3. **Democracy Plus**, si mbështetës. D+ rekomandon vetë integrimin e e-prokurimit me OSHP-në në kohë reale.

Demonstrimi duhet të ndërtohet mbi dy histori: Suhareka, si rast i kontestuar për "statusin në datë", dhe Mitrovica, si rast i konfirmimit nga lëshuesi.

## Pretendime që i pamë vetëm si fragmente kërkimi

Pretendimet e mëposhtme u panë vetëm si titull ose fragment kërkimi, ose janë njohuri të përgjithshme. Mos i citoni në raport apo video pa e lexuar burimin e plotë.

| Pretendimi | Burimi | Statusi |
|---|---|---|
| Vita rifilloi grumbullimin pas takimit me ministrin; analizat e Vitës "pa qumësht pluhur" | [Telegrafi](https://telegrafi.com/perfundon-takimi-i-fermereve-me-ministrin-e-bujqesise-krasniqi-nga-sonte-vita-rifillon-grumbullimin-e-qumeshtit/) | Fragment |
| AUV kundërshton Vitën; "VITA 100% e pastër" | [Tandem Press](https://tandempress.net/auv-demanton-viten-dhe-mediat-e-devolleve-ne-analiza-eshte-gjetur-vaj-palme-dhe-qumesht-pluhur-ne-produkte-te-deklaruara-si-qumesht-nga-vita/); [Gazeta Metro](https://www.gazetametro.net/raporti-i-auv-qumeshti-dhe-jogurti-vita-100-te-pastra-as-vaj-palme-e-as-qumesht-pluhur/) | Fragment |
| "Çdo i pesti produkt qumështi" me përbërës të padeklaruar | [Koha](https://www.koha.net/en/lajmet-e-mbremjes-ktv/cdo-i-pesti-produkt-qumeshti-me-vaj-palme-ose-perberes-tjeter-te-padeklaruar) | Fragment |
| Protesta e fermerëve; 5–6 tonë qumësht i pambledhur nga Podujeva dhe Vushtrria | [Telegrafi](https://telegrafi.com/shoqata-e-qumeshtoreve-5-6-tone-qumesht-nga-podujeva-e-vushtrria-mbesin-pa-u-grumbulluar/) | Fragment |
| Sulme kibernetike në BKS, "të dhënat e klientëve në rrezik" | [Telegrafi](https://telegrafi.com/sulmet-kibernetike-ne-byrone-kosovare-te-sigurimit-hoxhaj-te-dhenat-e-klienteve-jane-te-rrezikuara/) | Fragment, pa datë |
| Rritje e mashtrimeve me SMS; bankat hapin kanale 24/7 | [Telegrafi](https://telegrafi.com/rriten-rastet-e-mashtrimeve-permes-sms-ve-bankat-aktivizojne-kanale-emergjente-raportimi-24-7/) | Fragment, pa datë |
| Sulmi i korrikut 2026 ndaj ueb-faqeve qeveritare | [Telegrafi](https://telegrafi.com/si-dhe-kush-sulmoi-ueb-faqet-qeveritare-te-kosoves/) | Fragment |
| Pezullime licencash nga Oda e Infermierëve; mjek i rremë në Ferizaj | [Telegrafi](https://telegrafi.com/oda-e-infermiereve-pezullon-dy-licenca-dhe-gjobit-disa-anetare-per-shkelje-te-kodit-etik/) | Fragment |
| Tenderi i uniformave të MPJD-së me etiketa të falsifikuara | [Urgjent](https://www.urgjent.com/lajme/pretendime-per-etiketa-te-falsifikuara-e-kepuce-jo-lekure-bllokohet-serish-tenderi-i-mpjd-se-per-shoferet/) | Fragment |
| Zgjidhja DPP e Compellio për ekonominë qarkore (2023) | [Corporate News](https://corporatenews.lu/en/archives-shortcut/archives/article/2023/04/compellio-drives-blockchain-innovation-with-a-new-digital-product-passport-solution-for-the-circular-economy) | Fragment |
| Shtyrja e EUDR-së dhe paketa e thjeshtimit | [EY](https://taxnews.ey.com/news/2026-0237-eu-deforestation-regulation-application-postponed-to-30-december-2026) | Fragment |
| Afatet e DORA-s dhe CRA-së; RFC 3161 dhe Sigstore si konkurrentë | [DORA](https://eur-lex.europa.eu/eli/reg/2022/2554/oj); [CRA](https://eur-lex.europa.eu/eli/reg/2024/2847/oj) | Njohuri e përgjithshme, e paverifikuar |
| Tenderi i Universitetit të Prizrenit (€650k, ISO 45001 i falsifikuar) | — | Nuk u gjet fare |

Duhet thënë edhe se ndalimi i përzierjes së qumështit u lexua në artikull të plotë, por artikulli nuk ka datë. Afati 90-ditor i tij ndoshta ka skaduar rreth nëntorit 2026.

## Përfundim

Gara do të fitohet nga një PoC ku jurisë i shpjegohet vetë Registry-ja. Pyetja "cili ishte regjistri në atë datë dhe a mund ta provoj pa i besuar askujt?" është e njëjtë në të tria idetë drejtuese. Ndryshon vetëm se kush ka nevojë për përgjigjen dhe sa shpejt ta nënshkruajë këtë në letër. Pastër fiton sepse kombinon një mosmarrëveshje të gjallë, një detyrim të ri ligjor për kategorizim dhe aktorë lokalë të motivuar që një ekip nga Mitrovica i arrin brenda dy javësh. Tenderi mbetet rezerva më e mirë, sepse ka përputhjen teknike më të pastër dhe një rast në oborrin e UMIB-it.

Motori teknik është në fakt i njëjti për të tria idetë: TAR i versionuar, verifikues i pavarur JCS + SHA-256 dhe ankorim në Shadownet. Nëse ekipi e ndërton këtë motor mirë në javën e parë, kalimi nga Pastër te tenderi kërkon vetëm ndryshimin e skemës dhe të historisë, jo rishkrimin e kodit. Kjo e ul rrezikun e zgjedhjes më shumë se çdo analizë tjetër.
