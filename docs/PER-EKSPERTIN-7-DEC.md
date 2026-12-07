# Ura (propozim: bashkim me CertiChain): përmbledhje për ekspertin e blockchain-it

> Draft, 7 dhjetor 2026. Ideja ende nuk është e mbyllur.

Ekipi BlockJump OIC 2026, UMIB (Kosovë). Afati: e diel, 13 dhjetor 2026, 23:59 CET. **Kod nuk kemi ende, asgjë nuk është ndërtuar**; çdo veçori më poshtë është plan ("do të", "synojmë"). Shenjat: ✅ e lexuar në burim · ⚠️ burim dytësor ose faqe e pahapur · ❓ ide e jona ose e pakonfirmuar. Propozimi: **Ura (propozim: bashkim me CertiChain)**, sfida C1 (diploma dhe certifikata të verifikueshme), me një shtresë sigurie brenda Urës. Nuk është vendim i mbyllur.

## Përgjigje të shkurtra për pyetjet e ndihmëses
| Pyetja | Përgjigje | Pjesa |
|---|---|---|
| Versioni i parë si draft | Po: tri rrjedha (lëshues, i diplomuar, verifikues) | 3 |
| MVP nga zero, përgjysmë apo sugjerime? | Sugjerime dhe rishikim. Kodin e ndërtojmë ne | 8 |
| Letra nga UMIB | **Letër nuk ka ende.** Ka një email të 26 nëntorit | 6 |
| Çka kërkojmë, çka presim | Thirrje 30 min, rishikim, mendim me shkrim | 8 |
| Ide e fortë? | Po, me dobësi të hapura | 5 |
| Emri | "Ura" = ura mes institucionit dhe punëdhënësit | 7 |
| Detajet e projektit | Seksionet 1-10 të këtij dokumenti | 1-10 |
| Siguria brenda Urës | Po, është pjesë e dizajnit | 4 |

## 1. Ura në 30 sekonda
- **Problemi:** diploma ose certifikata është një PDF ose letër. Punëdhënësi në Kosovë ose jashtë nuk e kontrollon dot shpejt. Nuk ka regjistër qendror dhe njerëzit shkojnë te noteri për kopje të vërtetuara ✅. KEK (dhjetor 2024) i kontrolloi me dorë 471 kandidatë ✅. Në Prizren, një qendër e paakredituar dyshohet se ka lëshuar rreth 1,679 diploma profesionale që nga 2019 (akuzë, jo vendim; burimet nuk pajtohen plotësisht) ⚠️.
- **Zgjidhja (plan): Ura si platformë SaaS.** Ofruesit e kurseve (akademi, shkolla gjuhësh, qendra trajnimi), fakultetet, universitetet dhe shkolla të tjera do t'i lëshojnë certifikatat përmes sistemit tonë. Punëdhënësit dhe institucionet e tjera (HR, rekrutues, komisione tenderësh, ambasada, zyra njohjeje) do t'i verifikojnë përmes tij. Çdo certifikatë regjistrohet në Compellio Registry. Synojmë që një QR të vendoset mbi PDF-në ekzistuese dhe që verdikti të jetë: i vlefshëm, i falsifikuar, i revokuar, me datë të prapme, ose i ndryshuar. Synojmë që Ura të tregojë edhe nëse institucioni ishte i akredituar **në ditën kur nënshkroi**.
- **Kush e përdor dhe kush paguan (modeli SaaS, opsione):** verifikimi i vetëm është falas, pa login. Të diplomuarit mbajnë QR-në. Për paguesin ka dy opsione, që mund të bashkohen: (a) lëshuesit paguajnë një abonim në vit ose një tarifë për çdo certifikatë të lëshuar; (b) verifikuesit paguajnë për kontrolle në grup (HR, agjenci rekrutimi). **Gatishmëria për të paguar nuk është provuar** ❓.
- **"Nuk është thjesht një timestamp?"** Një timestamp thotë që një skedar ekzistonte në një kohë. Këtu Registry thotë **kush e garantoi cilin version, në çfarë radhe, nën cilin akreditim atë ditë**, dhe kushdo e kontrollon pa u besuar as neve.

## 2. Gara
| Çka | Detaji |
|---|---|
| Emri, organizuesit | BlockJump Open Innovation Challenges 2026. Compellio, Kutia, Luxembourg Blockchain Lab ✅ |
| Sfida jonë | **Challenge 1**: "Diplomas that any employer can check with one scan, in Kosovo and abroad". Përfshin edhe certifikata kursesh, akreditime, licenca ✅ |
| Rregulli teknik | Çdo PoC i regjistron të dhënat si **TAR** përmes **Compellio Registry API** ✅ |
| Vlerësimi | **70%**: punon, përdor Registry si duhet, përputhet me raportin. **30%**: përdorues dhe blerës real, dhe rruga për t'i arritur ✅ |
| Dorëzimet (të tria, ose pa pikë) | Raport max 4 faqe (shablloni i Compellio) · repo kodi (publike, ose private me akses për Compellio) · video demo 2 minuta ✅ |
| Afatet | Dorëzim 13 dhjetor 23:59 CET · vlerësim 14-16 dhjetor · Selection Day online 17 dhjetor · ceremonia 18 dhjetor ✅ |
| Çmimet | EUR 1,500 / 800 / 400 për sfidë ✅. Ekip 2-5 vetë ✅ |
| E hapur | A është UMIB i pranueshëm: briefet thonë "University of Prishtina students", faqja zyrtare thotë studentë në Kosovë. Është pyetje e hapur për organizuesit ❓ |

**Registry (udhëzuesi v1.1, 12 nëntor 2026):** një TAR = një regjistrim (një smart contract). **Version** = kopje e re e ruajtur, versionet e vjetra mbeten të lexueshme. Në zinxhir shkon vetëm **checksum**-i i çdo versioni.
- Thirrjet: `POST` krijon · `GET /<id>` versioni i fundit · `PUT /<id>` version i ri · `GET /version/<id>:<n>` një version i caktuar ✅.
- Kontrata ka `getChecksum(v)`, `totalVersions()` dhe eventin `Updated` ✅. **API nuk jep timestamp**: koha vjen nga blloku i eventit ✅.
- Lokalisht (Docker, pa API key): porti është 6060, jo 8080 siç thotë udhëzuesi ✅. Zinxhiri lokal është 31337. **Shadownet** (testnet publik, id 127823) është opsional, por e duam për videon, sepse kohët e blloqeve lokale i kontrollojmë ne ✅.
- Kufijtë, **lexuar në kod v0.0.7, ende të paprovuar** (testi i ditës 1): checksum-i është SHA-256 i JSON-it ashtu siç dërgohet, jo JCS. `PUT` mund të kthejë 201 edhe kur shkrimi në zinxhir dështon ⚠️. `find` kërkon si nënvarg në gjithë JSON-in ⚠️. Fushat e fshehura (`sd`) dhe `DELETE` nuk punojnë lokalisht. Një shkrim në një kohë. Një wallet nënshkruan gjithçka.

## 3. Versioni i parë (draft): si do ta përdorim
Gjithçka këtu është plan, nuk është ndërtuar. Ura do të jetë një platformë SaaS me dy anë: **paneli i lëshuesit** (hyrje, lëshim, QR) dhe **portali i verifikuesit** (kontroll i vetëm, dhe kontroll në grup për HR).

**Lëshuesi (ofrues kursesh, fakultet, universitet, shkollë): paneli i lëshuesit → lëshim → QR:**
1. Do të hapet një `ISSUER` TAR: emri dhe referenca e akreditimit. Në demo do ta hapë "rregullatori", që do të jemi ne ❓.
2. Lëshuesi do të ngarkojë PDF-në që ka tashmë (pa ndryshuar shabllonin) ose një listë. Ura do të llogarisë SHA-256 të PDF-së, do të bëjë një fingerprint me salt për të diplomuarin, do të ndërtojë JSON kanonik, do ta nënshkruajë (❓ Ed25519/JWS), do të bëjë `POST` të një `CERT` TAR dhe do të **lexojë prapa nga zinxhiri**. Pastaj do të vendosë QR-në.
3. Korrigjim ose revokim = `PUT` me arsye. `DELETE` nuk do ta përdorim.

**I diplomuari:** do të marrë PDF-në me QR dhe "paketën e dëshmisë" (PDF + regjistrimi + adresa në zinxhir). Llogari për të nuk planifikojmë në versionin e parë ❓.

**Verifikuesi (HR, rekrutues, komision tenderi, ambasadë, zyrë njohjeje): portali i verifikimit.** Do të skanojë QR-në, do të shkruajë kodin ose do të hedhë PDF-në. Faqja synojmë të jetë pa login, në shqip, anglisht, gjermanisht. Kontrolli i vetëm është falas. Kontroll në grup për HR, me listë kodesh (rasti KEK, 30 kode), vetëm nëse na mbetet kohë.

| Ekrani (plan) | Kush | Çka do të bëjë | Çka prek |
|---|---|---|---|
| Paneli i lëshuesit | lëshuesi | lëshon, korrigjon, revokon, shfaq historikun | `CERT` TAR |
| Paneli i akreditimit | rregullatori (në demo: ne) | vë statusin e lëshuesit me datë efektive | `ISSUER` TAR |
| Faqja e verifikimit | kushdo | QR, kod ose PDF, dhe zgjedhës date | `GET` + kontrata |
| Kontroll në grup | HR | listë kodesh ❓ | si më sipër |
| Paketa e dëshmisë | i diplomuari, verifikuesi | shkarkon PDF + regjistrim + adresë | asgjë |

| Regjistrimi (plan) | Versionet | Mbetet jashtë zinxhirit |
|---|---|---|
| `ISSUER` (një për lëshues) | v1: emri dhe ref. akreditimit. Pastaj: i akredituar, pezulluar ose tërhequr, me datë efektive. Çelësat publikë ❓ | kontaktet, JSON në DB-në tonë |
| `CERT` (një për certifikatë) | v1: id e lëshuesit, hash me salt i të diplomuarit, SHA-256 i PDF-së, programi. v2+: korrigjuar ose revokuar, me arsye | PDF, emri, datëlindja, notat, salt-et, indeksi ynë id-në-TAR (sepse `find` është nënvarg) |

**Verifikimi (plan):** faqja do ta hash-ojë PDF-në në shfletues, do të lexojë regjistrimin, do ta hash-ojë dhe do ta krahasojë me `getChecksum(version)` direkt nga kontrata. Pastaj do të lexojë statusin e lëshuesit në kohën e bllokut të v1 dhe sot. Synojmë që të mos u besojë as neve, as Compellio-s.

**Verdiktet (plan):** i vlefshëm (gjelbër: hash-i përputhet dhe lëshuesi ishte i akredituar) · i falsifikuar (kuq: hash-i nuk përputhet ose s'ka regjistrim) · i revokuar (versioni i fundit është revokim, v1 mbetet i lexueshëm) · me datë të prapme (data e deklaruar është para kohës së bllokut të v1) · **i ndryshuar** (ambër: "ndryshuar 3 ditë pas lëshimit"). Plus ❓ "lëshuesi i paakredituar atë ditë": kuq edhe kur hash-i përputhet.

**"I vlefshëm në ditën X" (synim):** i njëjti PDF, i njëjti hash, por verdikti do të ndryshojë me datën, sepse statusi i lëshuesit është regjistrim më vete me versione. Shembull (data ilustruese): "i vlefshëm sot, por jo më 16 tetor". Data efektive e statusit e shkruan ai që e regjistron, kurse koha e bllokut është kur u regjistrua; do t'i tregojmë të dyja ❓. Rasti në Suharekë: certifikata e kompanisë së rekomanduar për një tender ishte e pezulluar 1-23 tetor 2026 ndërsa QR thoshte "Valid"; dyshohet edhe falsifikim dokumentesh ✅.

**Paketa e dëshmisë** do të verifikohet edhe nëse ne mbyllemi, sepse checksum-i qëndron në zinxhir. Nëse leximi i Registry API kërkon llogari, nuk e dimë ❓; leximi nga zinxhiri jo.

## 4. Siguria brenda Urës
| Kërcënimi | Si e ndalon Ura (plan) | Kufiri i ndershëm |
|---|---|---|
| PDF e falsifikuar | hash-i i PDF-së është në regjistrim; verifikuesi e hash-on vetë; nuk përputhet: kuq | nuk kap rekordin e parë të rremë nga një lëshues real |
| Notë e ndryshuar | njësoj: një bit ndryshe, hash-i dështon | njësoj |
| Datim prapa | koha e bllokut të `Updated` jep "regjistruar më së voni më"; data e deklaruar para saj = datë e prapme | blloqet lokale i kontrollojmë ne; videoja në Shadownet |
| Ri-redaktim i heshtur nga lëshuesi | korrigjimi është version i ri; v1 mbetet i lexueshëm; del ambër "ndryshuar" | lëshuesi mund të shkruajë version të ri; e tregojmë, nuk e ndalojmë |
| Diplomë e revokuar që përdoret prapë | revokim = `PUT`; verifikuesi lexon gjithmonë versionin e fundit | një paketë e vjetër tregon gjendjen e atëhershme; duhet kontrolluar përsëri |
| Çelës i vjedhur i lëshuesit ❓ | çelësa për çdo lëshues; rrotullim dhe revokim si versione në `ISSUER`; nënshkrimet para revokimit mbeten të vlefshme, pas tij kuq | çfarë nënshkruhet para se lëshuesi ta vërejë duket e vërtetë |
| Qendër e paakredituar | statusi është regjistrim me versione; kuq edhe kur hash-i përputhet | rregullatori i demos do të jemi ne; regjistër publik ofruesish nuk gjetëm ❓ |
| Të dhëna personale, GDPR | emri, numri personal, notat jashtë zinxhirit, në zinxhir vetëm checksum; fingerprint me salt | nuk kemi rishikim ligjor ❓; `sd` dhe `DELETE`: lexuar në kod v0.0.7, ende të paprovuar |
| Një wallet nënshkruan gjithçka | nënshkrim për çdo lëshues në payload; opsion: instancë e dytë me çelës të vetin për rolin e akreditimit ❓ | wallet-i i Registry mbetet një; e themi në raport |
| `PUT` kthen 201 por zinxhiri dështoi ⚠️ | pas çdo shkrimi do të lexojmë `totalVersions()` dhe `getChecksum()` dhe do t'i krahasojmë; shkrimet në radhë; para ri-dërgimit të `POST` do të kërkojmë ❓ | e lexuar në kod, e paprovuar |

**Pjesët e sigurisë që synojmë t'i integrojmë:**
- **Çelës nënshkrimi për çdo lëshues** (Ed25519, JWS mbi JSON kanonik, çelësi publik te `ISSUER`) ❓ nuk është ndërtuar. Ekipi e vlerëson rreth 1 ditë. Një nga 5 rivalët e ka tashmë (çelësi publik si TAR më vete), pra është minimum, jo dallim.
- **Ruajtja e çelësit:** çelësi privat nuk do të dalë nga pajisja ose vault-i i lëshuesit; në Registry do të shkojë vetëm pjesa publike; krijimi i parë me dy dëshmitarë ❓. Në PoC ruajtja do të jetë e thjeshtë (vault lokal); HSM është plan i largët, jo diçka që ndërtojmë ❓.
- **Rrotullim dhe revokim i çelësit:** çelës i ri = version i ri te `ISSUER` me datë; çelës i revokuar = version me kohën e bllokut. Verifikuesi do të përgjigjet "çelësi ishte i vlefshëm ditën e nënshkrimit, i revokuar më [kohë blloku]" ❓.
- **Hash me salt** për emrin, numrin personal dhe notën; salt-et mbeten te ne.
- **Leximi prapa nga zinxhiri** pas çdo shkrimi, një shkrim në një kohë, verifikuesi lexon kontratën direkt.
- **Opsional, ❓ vetëm ide:** treguesit e "fabrikave të certifikatave të rreme" (p.sh. gjurma e çelësit të rrjedhur ose id e një lëshuesi të tërhequr) ndahen me të tjerët si objekte STIX përmes **BCBCTI** të Compellio-s (server TAXII 2.1, çdo objekt bëhet TAR). BCBCTI është mjeti i C3, pra këtu është shtesë; ka stack të veçantë Docker me të njëjtat porte si Registry (ndalet njëri para tjetrit) ⚠️. E bëjmë vetëm nëse bërthama mbaron.

## 5. Pse mendojmë se është ide e fortë, dhe ku është e dobët
**Të forta:**
- **Raste në Kosovë:** KEK, 471 kandidatë të kontrolluar me dorë ✅. Prizren, ~1,679 diploma (gusht 2026, akuzë, jo vendim) ⚠️. Suharekë, tender prej €490k: certifikata e kompanisë së rekomanduar ishte e pezulluar ndërsa QR thoshte "Valid", dhe dyshohet falsifikim ✅. Policia (mars 2023): certifikatat gjermane të gjuhës janë dokumenti më i falsifikuar për viza ✅.
- **Platforma e ministrisë** për njohjen e diplomave (të huaja) është jashtë funksionit që nga marsi 2025, pas rrjedhjes së të dhënave ✅. Regjistër qendror nuk ka ✅.
- **Heimerer College (Prishtinë):** nga ~200 studentë në vit, 100-150 duan Gjermaninë ✅. Kontakt nuk kemi.
- **Platformat mbyllen:** Mozilla Backpack u mbyll në gusht 2019 ✅; Badgr shkoi te Canvas, pastaj Parchment ⚠️. Paketa jonë do të verifikohet edhe pa ne.
- **Diferenca (nga leximi i kodit të rivalëve, ⚠️ repo-t ndryshojnë çdo ditë):** asnjë nga 5 repo rivale publike nuk ka "i vlefshëm në ditën X", kohën e bllokut si dëshmi, as Shadownet.
- Pikët tona (mendim i ekipit): WOW 4, kërkesa 3, lehtësia 4, përshtatja me C1 5.

**Të dobëta:**
- **C1 ka 5 repo rivale publike**, sfida më e mbushur. Njëri ka paketë të plotë (video, raport, teste); ne kemi **zero kod**. Një tjetër e shënon akreditimin si "Missing" në planin e tij, pra mund ta kopjojë idenë ❓.
- Ura nuk e ndalon një lëshues të korruptuar por të akredituar: e para e rreme mbetet e rreme. Shesim përgjegjësi dhe "i vlefshëm në ditën X", jo "fundin e mashtrimit".
- **Letër nuk kemi.** Asnjë blerës tjetër nuk ka thënë po. Kush paguan dhe gatishmëria për të paguar janë ❓.
- UMIB i printon tashmë QR në dokumente dhe SMU i verifikon me numër personal ✅.
- Compellio ka produkt të vet në fushë (AlmaMint) ⚠️. Portofoli i eID-së i Kosovës (3 nëntor 2026): nuk gjetëm dëshmi që mban diploma ✅; QR tani, portofoli më vonë.

## 6. Letra nga UMIB
**Çka ekziston:** një **email i 26 nëntorit** nga koordinatori i zyrës së karrierës së UIBM (UIBM = UMIB), pasi u konsultua me zyrën e studentëve. Sipas shënimeve tona, ai i quajti diplomat **"shumë relevante dhe e nevojshme"** (very relevant and needed). Ftoi një zgjidhje më të avancuar, më të lehtë për punëdhënësit në Kosovë dhe jashtë, dhe ofroi bashkëpunim. Nga i njëjti kontakt: SMU verifikon me numër personal. **Ky email nuk është letër interesi.**

**Çka kërkojmë tani (e hapur më 7 dhjetor):** ekipi synon t'i shkruajë një kontakti në universitet për një **letër interesi jo-detyruese** për Urën. Letra do të thotë që universiteti:
1. e njeh problemin e verifikimit të diplomave dhe certifikatave;
2. e sheh Urën si të dobishme;
3. ka interes për një pilot pas garës.

Mund t'i dërgojmë ne një draft që ta ndryshojë; letra nuk krijon asnjë obligim. **Afati që synojmë: e enjte, 10 dhjetor** (gara mbyllet e diel, 13 dhjetor). Kërkesa e përmend si emër pune "Ura" dhe shton fjalinë: "Ura tregon edhe nëse institucioni ishte i akredituar në ditën kur u lëshua diploma." Letra na shërben si siguri për 30%-in e pikëve.

**Statusi: letra NUK është marrë.** Nuk e dimë ende nëse kërkesa është dërguar. Dokumentet tona nuk thonë nëse ky kontakt është i njëjti person me koordinatorin e 26 nëntorit.

## 7. Emri
- **Ura** do të thotë "ura" në shqip: ura mes institucionit që lëshon dhe punëdhënësit që kontrollon, edhe jashtë vendit. E shkurtër, pa "ë" (shkruhet Ura, jo Urë), pra e lehtë në anglisht dhe gjermanisht. Slogan: "Valid on the day". **Emër pune**, mund të ndryshojë.
- **Opsione në shqyrtim:** *Valida* (lexohet "valid" në të tria gjuhët dhe përputhet me "i vlefshëm në ditën X") · *ValidOn* (variant i së njëjtës ide, ❓ s'është te dokumentet e kërkimit) · *CertiUra* (bashkon CertiChain me Ura-n).
- Asnjë emër nuk është kontrolluar për domain, markë ose produkt ekzistues ❓.

## 8. Çka na duhet nga eksperti dhe çka presim
**MVP-ja:** nuk na duhet MVP i plotë nga zero, as i gjysmës. **Ekipi e ndërton në 5 ditë.** Na duhen **sugjerime konkrete dhe një rishikim** i dizajnit: modeli i besimit, menaxhimi i çelësave, "i vlefshëm në ditën X", përdorimi i Registry, siguria.
- **Presim:** (1) një thirrje 30 minutash, mundësisht të mërkurën, 9 dhjetor; (2) komente me shkrim ose me gojë mbi pyetjet më poshtë; (3) nëse pranon, një mendim i shkurtër me shkrim (2-3 fjali) që mund ta citojmë në raport, me lejen e tij.
- **Nuk kërkojmë:** kod, hosting.

**Pyetjet:**
1. **Modeli i besimit:** një wallet nënshkruan çdo shkrim, kurse nënshkrimi i lëshuesit është në payload-in tonë. A mjafton kjo për një juri skeptike, apo çdo lëshues duhet instancë ose wallet i vet? (Funksionet `replace`/`successor`/`isTransferred` janë në ABI-n e kontratës, e parë në një repo publike ⚠️: a shërbejnë për pasardhje çelësash?)
2. **"I vlefshëm në ditën X":** synojmë të përdorim kohën e bllokut të `Updated` për statusin e lëshuesit dhe për v1. A është e shëndoshë? Ç'të bëjmë me finalitetin në Shadownet dhe me ndryshimin mes datës efektive të deklaruar dhe kohës së bllokut?
3. **Çelësat në një shkollë të vogël:** si i ruajmë pa HSM; çfarë është minimumi realist për rrotullim dhe revokim të çelësit?
4. **Checksum:** Registry hash-on JSON-in ashtu siç dërgohet, jo JCS. Ne vetë dërgojmë JSON kanonik. Cilat kurthe ka për verifikuesin në shfletues (radhitja e çelësave, Unicode, numrat)?
5. **Shkrime të dështuara:** `PUT` mund të kthejë 201 pa shkrim në zinxhir. A mjafton radha me një shkrim dhe leximi prapa, apo ka mënyrë më të pastër (idempotencë, kërkim para ri-dërgimit)?
6. **Privatësia:** a është fingerprint me salt për të dhëna me pak entropi (nota) i sigurt? Ku i mbajmë salt-et? A llogaritet checksum-i në zinxhir si e dhënë personale në GDPR?
7. **Roli i akreditimit:** një instancë e dytë me çelës të vetin që luan rregullatorin kundrejt çelësit tonë. A e pranon një juri një rregullatori të simuluar nëse e themi hapur? Kush e shkruan statusin në jetën reale?
8. **Shadownet:** cilat kurthe ka me DCAP.Web v0.0.9 (ende i paprovuar)? A testojnë gjyqtarët Registry lokal apo të hostuar (pyetje e hapur për organizuesit)?

## 9. Plani deri më 13 dhjetor (propozim)
| Dita | Çka |
|---|---|
| Hën 7 | Brief te eksperti. Ekipi synon të dërgojë kërkesën për letër. Testi i ditës 1: `find`, `sd`, `DELETE`, checksum, Shadownet, instancë e dytë me çelës të vetin |
| Mar 8 | Skeleti: `ISSUER` + `CERT`, lëshim dhe verifikim, JSON kanonik, leximi prapa nga zinxhiri. Përgjigje nga eksperti (synim) |
| Mër 9 | **Pikë vendimi:** a ka përgjigjur një kolegj ose rekrutues; ndryshe shohim rezervat (seksioni 10). Çelësa nënshkrimi për çdo lëshues. Thirrja me ekspertin (synim), nëse pranon |
| Enj 10 | Versione, revokim, "i ndryshuar". "I vlefshëm në ditën X" dhe statusi i lëshuesit. Letra nga UMIB (synim) |
| Pre 11 | Rrotullim i çelësit, kontrolli në grup nëse ka kohë. Provë e plotë në Shadownet. Skanim i ri i repo-ve rivale |
| Sht 12 | Raporti (4 faqe, shabllon Compellio). Video 2 minuta në Shadownet. Repo me një komandë nisjeje |
| Die 13 | Kontrolle përfundimtare dhe dorëzim para 23:59 CET (synim: pasdite) |

## 10. Alternativat (rezerva)
- **Pasaporta e Pajisjes (C3):** çdo laptop, server ose disk është një regjistrim; çdo dorëzim është version i nënshkruar nga dhënësi dhe marrësi, dhe "shitur" pa "fshirë" para tij del kuq. Asnjë nga 3 rivalët publikë të C3 nuk e bën ✅. Rezervë, sepse është sfidë tjetër dhe nuk kemi rast abuzimi në Kosovë; rasti i verifikuar është SEC, 2022, USD 35M ✅.
- **Zinxhiri i Ftohtë (C2):** pasaportë për qumësht dhe mish, çdo dorëzim i nënshkruar. Raste të reja në Kosovë (mish i skaduar, shtator 2026; 93 nga 495 mostra qumështi jo në rregull, gusht 2026) ✅. Rezervë, sepse ESPR e përjashton ushqimin, përshtatja me C2 është 3 dhe nuk kemi kontakt blerësi.
- Rregulli ynë: e zgjedhim Urën para zinxhirit të ftohtë vetëm nëse një kolegj ose rekrutues përgjigjet deri të mërkurën, 9 dhjetor.
