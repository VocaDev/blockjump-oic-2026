# Ide të reja për C3 (cybersecurity): katër ide që nuk i kemi pasur

Data: 4 dhjetor 2026. Afati i garës: e diel, 13 dhjetor, 23:59 CET (9 ditë).

Këto ide janë **të reja** krahasuar me 29 idetë në `docs/ALL-IDEAS.md` (Publiko, Zarfi, OraZero, ReleaseSeal, AccessTrail, ArkivSeal, KutiaZezë, BugNotary, vula e zgjedhjeve, threat-sharing etj.) dhe me raportin e mëparshëm. Secila ka një rast të vërtetë në Kosovë nga 2025–2026.

## Shkurt: renditja

| # | Ideja | Kërcënimi konkret | Pse e veçantë | Përputhja me Registry | Letra brenda 9 ditëve |
|---|---|---|---|---|---|
| 1 | **Origjinali**: "A e ka transmetuar vërtet RTK këtë?" | Deepfake me gazetarë, mjekë dhe politikanë (shkurt dhe qershor 2026) | Askush në garë s'ka gjasë ta bëjë; demo "wow" | Shumë e mirë (origjinali v1, korrigjimet si versione) | Mesatare-e lartë (Internews Kosova / Krypometer, Kallxo, KTV) |
| 2 | **IBAN-Roja**: llogaria bankare e furnitorit me histori | Mashtrimi me faturë dhe IBAN të ndërruar | Mosha e versionit *është* sinjali i sigurisë | Shkëlqyeshme | Mesatare (Oda Ekonomike, zyra kontabiliteti) |
| 3 | **Vula Zyrtare**: verifiko SMS/email-in "zyrtar" | Email të rreme në emër të Policisë (nëntor 2025), SMS për gjoba trafiku (qershor 2026) | Kundërhelm i drejtpërdrejtë ndaj phishing-ut | E mirë | E ulët-mesatare (Posta, banka) |
| 4 | **Kopja e Pastër**: kopje rezervë të vulosura kundër ransomware | KFC Kosova, grupi TheGentlemen (gusht 2026) | Provon cila kopje është e pastër dhe cilat skedarë "të rrjedhur" janë të sajuar | E mirë | Mesatare (firma IT që mbajnë SME) |

**Rekomandimi:** nëse ekipi do diçka "tepër të veçantë" në C3, **Origjinali** është ideja. Ka dhimbjen më të freskët dhe më të dukshme, demonstrimi kuptohet për 10 sekonda dhe nuk ngjan me asnjë demo BCBCTI apo "log integrity" që do sjellin ekipet e tjera. **IBAN-Roja** është e dyta: më pak e bujshme, por me përdorimin më elegant të versionimit dhe me lidhje me aplikimin e Kosovës për SEPA.

---

## 1. Origjinali: regjistri i origjinaleve kundër deepfake-ve

**Problemi (i dokumentuar):**
- Shkurt 2026: video të rreme me AI ku prezantuesi i RTK-së **Gëzim Bimbashi** "lajmëron" një kurë mrekullie. Ai tha se zëri nuk ishte i tij dhe RTK s'e kishte transmetuar kurrë. U përdorën edhe Blendi Fevziu, mjekët Mentor Petrela dhe Ilir Alimehmeti, këngëtaret Shyhrete Behluli dhe Adelina Ismaili, si dhe logot e **RTK, KTV, Top Channel, TV Klan** ([Prishtina Insight, 28 shkurt 2026](https://prishtinainsight.com/albanian-speaking-journalists-doctors-and-artists-targeted-in-ai-driven-health-scams-mag/)).
- Qershor 2026, para zgjedhjeve të parakohshme të 7 qershorit: foto të sajuara me AI për Kurtin, Osmanin, Abdixhikun, Hamzën, Lushtakun dhe të tjerë. **Besnik Tahiri u detyrua të publikonte origjinalet** për të provuar manipulimin. Krypometer (Internews Kosova) i demantoi disa ([Prishtina Insight, 2 qershor 2026](https://prishtinainsight.com/ai-generated-disinformation-ahead-of-kosovos-snap-election-campaign-mag/)).

Pika kyçe: sot, kur dikush thotë "ky është origjinali", askush nuk mund ta provojë që origjinali ekzistonte **para** fake-ut dhe që s'është ndryshuar pas. Ky është pikërisht problemi që zgjidh Registry.

**Produkti:**
- Redaksia (RTK, KTV, Kallxo) ose zyra e shtypit e një politikani regjistron çdo material që publikon: video e transmetuar, foto zyrtare, deklaratë.
- Çdo material bëhet TAR me: SHA-256 të skedarit, **hash perceptual** (pHash) për foton ose për kornizat kyçe të videos, kohën, kanalin, autorin (të nënshkruar me çelësin e redaksisë).
- Korrigjimet, prerjet dhe versionet e shkurtra bëhen **PUT** me arsye ("prerë për Instagram", "korrigjuar titulli").
- Faqja publike "Verifiko": dikush ngarkon klipin viral → aplikacioni llogarit pHash dhe kërkon përputhjen më të afërt:
  - **E gjelbër:** "Transmetuar nga RTK më 3 shkurt, 19:30, v1. I pandryshuar."
  - **Portokalli:** "Ngjan 82% me origjinalin e RTK-së, por fytyra/zëri ndryshon këtu" (tregon diferencën vizualisht).
  - **Gri:** "Nuk ekziston në regjistrin e RTK-së." (Jo "fake" automatikisht: mungesa nuk është provë, por është sinjal i fortë kur RTK regjistron gjithçka.)

**Demo 2-minutëshe:** regjistrojmë një video "lajmi" të ekipit → krijojmë një deepfake të thjeshtë (ndërrim i audios ose i tekstit në ekran) → e ngarkojmë te verifikuesi: portokalli, me linkun në explorer-in e Shadownet që tregon se origjinali u vulos 2 ditë më herët.

**Pse blockchain dhe jo faqja e RTK-së:** RTK mund ta ndryshojë arkivin e vet në heshtje (problem politik në Kosovë, sidomos te transmetuesi publik). Me Registry, as RTK nuk mund ta ndërrojë origjinalin pa lënë gjurmë, dhe një fact-checker i pavarur e verifikon pa i besuar RTK-së.

**Kundërshtimi i jurisë: "C2PA / Content Credentials ekziston."** Përgjigjja: C2PA kërkon kamera dhe softuer të pajtueshëm, dhe metadatat fshihen kur Facebook/TikTok e rikodojnë videon. Origjinali punon me hash perceptual, pra e gjen origjinalin edhe pas rikodimit, dhe nuk kërkon pajisje të reja. Mund të lexojë C2PA kur ekziston, si sinjal shtesë.

**Blerësi dhe përdoruesi:**
- **Përdorues:** Krypometer / Internews Kosova (nënshkruese e IFCN), Kallxo / BIRN, Hibrid.info. Ata kanë arsye ta duan menjëherë.
- **Blerës:** televizionet (KTV/Koha, Klan Kosova, RTK) për mbrojtjen e markës; partitë në fushatë; Komisioni i Pavarur për Media si mbështetës.
- Letra më e shpejtë: **Internews Kosova (Krypometer)**, sepse ideja ua lehtëson punën që e bëjnë tashmë me dorë.

**Fizibiliteti në 9 ditë:** i lartë. `imagehash` (Python) për foto, `ffmpeg` për kornizat kyçe të videos, kërkim pHash në aplikacion (jo në Registry), TAR për çdo material. Pjesa më e vështirë: përputhja e videove me ndryshime të mëdha; për demo mjafton foto + video e shkurtër.

**Rreziqet:** nuk e zbulon AI-në; provon vetëm origjinalet. Funksionon vetëm aq sa redaksitë regjistrojnë. Mos thuani kurrë "e zbulojmë deepfake-un", thoni "e provojmë origjinalin".

---

## 2. IBAN-Roja: llogaria bankare e furnitorit, me histori

**Problemi:** mashtrimi klasik i faturave (Business Email Compromise): mashtruesi hyn në email-in e furnitorit ose e imiton, dhe dërgon "faturë me llogari të re". Policia e Kosovës dhe Oda Ekonomike paralajmëruan bashkërisht për këtë skemë dhe këshilluan bizneset ta **konfirmojnë llogarinë përmes një kanali tjetër** ([Policia e Kosovës + Oda Ekonomike](https://www.kosovopolice.com/en/joint-press-release-by-the-kosovo-police-and-kosovo-economic-chamber/)). Kujdes: ky njoftim është i vitit 2015. Duhet gjetur një rast i ri (2025–2026) para se të përdoret si argument kryesor. Mashtrimet me SMS në emër të bankave po rriten ([Telegrafi](https://telegrafi.com/rriten-rastet-e-mashtrimeve-permes-sms-ve-bankat-aktivizojne-kanale-emergjente-raportimi-24-7/), vetëm titull).

**Hook-u rregullator:** BQK aplikoi zyrtarisht për anëtarësim në **SEPA**, dhe BE e mirëpriti aplikimin më 19 nëntor 2026 ([Lovguiden / EEAS](https://www.lovguiden.dk/en/det-offentlige/eu-udenrigstjenesten/2026-11-20-eu-urges-fiscal-discipline-in-kosovo-and-welcomes-its-sepa-application)). Në BE, **Verification of Payee** (kontrolli emër–IBAN para pagesës) është i detyrueshëm që nga tetori 2025 ([LSEG](https://www.lseg.com/en/insights/risk-intelligence/verification-of-payee-becomes-mandatory-new-regulatory-rules-in-eu-payments)). Kosova do të duhet të ecë në këtë drejtim.

**Produkti:**
- Çdo biznes regjistron llogarinë e vet bankare si TAR, të nënshkruar nga biznesi (dhe opsionalisht të konfirmuar nga banka).
- Ndryshimi i llogarisë = **PUT**, version i ri. Versioni i ri ka "periudhë qetësie" 72-orëshe.
- Kontabilisti, para se të paguajë faturën, skanon QR-në në faturë ose shkruan NUI-në:
  - "IBAN-i përputhet me v3, aktiv që nga 12 mars 2025" → e gjelbër.
  - "Ky IBAN u shtua **para 2 orësh**" → e kuqe, telefononi furnitorin.
  - "Ky IBAN nuk ka qenë kurrë i këtij biznesi" → ndal.

**Pse është e veçantë:** këtu **mosha e versionit është vetë sinjali i sigurisë**. Asnjë ide tjetër nuk e përdor historinë e Registry-së kaq drejtpërdrejt. Juria e kupton menjëherë.

**Kundërshtimi:** "Bankat do e bëjnë VoP vetë." Po, por VoP kontrollon vetëm emrin; nuk e di që llogaria u ndërrua sot. IBAN-Roja punon para bankës, edhe për pagesa ndërkufitare nga Kosova te furnitorë në Shqipëri/Maqedoni (që janë tashmë në SEPA).

**Blerësi:** Oda Ekonomike e Kosovës / Oda Amerikane për anëtarët; zyrat e kontabilitetit (SCAAK); bankat si kanal. **Fizibiliteti:** shumë i lartë, rreth 3–4 ditë punë.

---

## 3. Vula Zyrtare: a e dërgoi vërtet Policia këtë mesazh?

**Problemi:**
- 28 nëntor 2025: email të rreme në emër të **Policisë së Kosovës, Agjencisë për Siguri Kibernetike dhe FBI-së**, me **numra lënde** që i bënin të dukeshin zyrtare ([Periskopi](https://periskopi.com/en/2025/11/false-mails-behalf-institutions-police-announcements-calls-citizens)).
- 22 qershor 2026: SMS të rreme për "gjoba të papaguara" në autostradën Ibrahim Rugova, me link pagese ([Periskopi](https://periskopi.com/en/2026/6/false-messages-returned-kosovo-police-appeal-caution)).
- SMS të rreme në emër të Postës së Kosovës ([Periskopi 2024](https://periskopi.com/en/2024/9/citizens-suspicious-sms-posta-calls-caution)).

**Produkti:** institucioni regjistron çdo fushatë mesazhesh dhe çdo numër lënde që dërgon (hash i tekstit + dërguesi + koha). Qytetari ngjit mesazhin ose numrin e lëndës në faqe ose në bot (Viber/WhatsApp): "Po, Policia e dërgoi këtë më 28 nëntor" ose "Ky numër lënde nuk ekziston". Revokimet dhe korrigjimet janë versione.

**Pse blockchain:** një vend i vetëm dhe neutral për të gjitha institucionet, që as institucioni s'mund ta ndryshojë pas faktit.

**Dobësia:** blerësi publik është i ngadaltë; "why blockchain" është më i dobët se te 1 dhe 2 (një listë në faqen e Policisë do të mjaftonte pjesërisht). Më mirë si veçori e Origjinalit ("regjistri i komunikimeve zyrtare") se sa ide më vete.

---

## 4. Kopja e Pastër: kopje rezervë të vulosura kundër ransomware

**Problemi:** 14 gusht 2026, grupi ransomware **TheGentlemen** pretendoi sulm ndaj **KFC Kosova** dhe kërcënoi publikimin e të dhënave ([DeXpose](https://www.dexpose.io/thegentlemen-targets-kfc-kosova-in-ransomware-attack/)). Pas një sulmi, firma ka dy pyetje: cila kopje rezervë është ende e pastër, dhe a janë "skedarët e rrjedhur" që publikon grupi të vërtetë apo të sajuar?

**Produkti:** çdo natë, agjenti llogarit pemën Merkle të skedarëve të kopjes rezervë dhe e regjistron rrënjën si version të ri. Pas sulmit: "kopja e 13 gushtit përputhet me vulën; 4,120 skedarë u ndryshuan pas orës 02:14". Kur grupi publikon një skedar "të rrjedhur", firma provon nëse ishte apo jo në kopjen e vulosur.

**Kundërshtimi:** S3 Object Lock / WORM ekzistojnë. Përgjigjja: ato i mbron administratori; vula e pavarur u shërben sigurimeve dhe gjykatës. Mbivendoset pjesërisht me KutiaZezë; e dobët si ide e parë.

---

## Çfarë duhet bërë nëse zgjidhni Origjinalin

1. Sot–nesër: email/telefon te **Internews Kosova (Krypometer)** dhe **Kallxo** me një faqe përshkrim + pyetjen "a do na shkruanit një letër interesi?".
2. Ditët 1–4: motori (TAR për çdo material, PUT për korrigjime, verifikues JCS + SHA-256 në shfletues) + pHash për foto.
3. Ditët 5–6: kornizat kyçe të videos, faqja "Verifiko" me tre ngjyrat.
4. Ditët 7–8: videoja 2-minutëshe (deepfake demonstrues i bërë nga ekipi, me fytyrat e ekipit, **jo** të personave realë), raporti 4-faqësh.
5. Në raport: përdorni rastet e Bimbashit dhe Tahirit si histori, si raste të raportuara nga Prishtina Insight.

## Kufizime të këtij kërkimi

- Rasti i mashtrimit me IBAN në Kosovë është i vitit 2015; nuk u gjet rast i ri publik.
- Artikujt e Telegrafit nuk hapen, u panë vetëm titujt.
- Nuk u verifikua nëse ndonjë redaksi në Kosovë përdor tashmë C2PA.
- Asnjë kontakt me emër nuk u verifikua.
