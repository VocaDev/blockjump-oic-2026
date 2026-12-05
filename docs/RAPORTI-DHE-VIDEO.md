# Raporti 4-faqësh dhe videoja 2-minutëshe: skeleti

5 dhjetor 2026. Plani i Tringës (PR #3) e cakton këtë punë për **11–12 dhjetor**. Ky skelet përgatitet që tash, që atëherë mos të nisim nga zeroja. Ideja ende **nuk është mbyllur**, prandaj tekstet shembull janë për **OraZero**, sepse ajo është e para në Top 3. Për Urën ose Gjurmën e Pronës, ndërrohen vetëm pjesët e shënuara me ✏️.

**Rregullat që gjykohen** (nga [README](../README.md)):

- **70%:** A punon? A e përdor Registry API-në siç duhet? A përputhet me raportin?
- **30%:** Përdoruesi dhe blerësi real, dhe rruga për t'i arritur.
- **Pa pitch:** AI vetvetiu nuk merr pikë.
- Pa raport, repo ose video, ose pa integrimin me Registry, nuk merr pikë fare.

**Kujdes:** template-i zyrtar i Compellio-s nuk është marrë ende. Faqja kutia.net nuk hapet nga këtu, dhe në [research notes](../docs/RESEARCH.md) shënohet si ❓. Kur të shkarkohet, ndiqni titujt e tij dhe fusni përmbajtjen më poshtë nën to.

---

## A. Raporti (max 4 faqe, në anglisht)

Ndarja e faqeve ndjek pikët: rreth 2.5 faqe për pjesën që vlen 70% dhe rreth 1.5 faqe për pjesën që vlen 30%.

### Faqja 1: Problem and threat (½ faqe) + Solution (½ faqe)

- **Problem** ✏️. Shembull për OraZero: "Since 1 Jun 2026, Kosovo banks, microfinance firms and insurers must report cyber incidents to the Central Bank within 4 hours of discovery (CBK Regulation, Art. 31.10). Today the only proof of the discovery time is an email and the firm's own logs, which the firm itself controls."
- **Threat model:**
  - Kush është pala që s'besohet: firma nën presion të afatit, dhe një admin që fshin rreshta nga log-et.
  - Çka sulmohet: koha e zbulimit dhe log-et.
  - Çka nuk mbulojmë.
- **Solution, një fjali:** "OraZero turns each incident into a Compellio Registry record whose version history *is* the timeline, signed step by step, with hourly sealed log fingerprints."

### Faqja 2: Architecture and Registry use (1 faqe, pjesa më e rëndësishme)

- Diagram i vogël: app → Registry API → chain (Etherlink Shadownet) → verifikuesi në shfletues.
- **Tabela e Registry-t.** Kopjohet nga "Registry map" te [ORAZERO.md](ORAZERO.md) ✏️:
  - llojet e regjistrave;
  - çka bën secili `POST` dhe `PUT`;
  - si lexohen versionet;
  - si krahasohet checksum-i me kontratën.
- **Pse blockchain:** 3 rreshta. Kush nuk mund ta rishkruajë dhe pse një DB ose RFC 3161 nuk mjafton.
- **Kufizimet, thënë hapur** (nga [REGISTRY.md](REGISTRY.md)). Kjo është pikërisht ajo që kontrollon "matches the report":
  - Registry-ja lokal nënshkruan me një wallet, prandaj nënshkrimet për person i shton aplikacioni.
  - `sd` dhe `DELETE` nuk punojnë lokalisht, prandaj përdorim hash-e të kripura dhe versione korrigjimi.
  - Versionet e chain-it nisin nga 0, ndërsa ato të Registry-t nga 1.
  - Shënohet digest-i i imazhit Docker që e testuam.

### Faqja 3: Demo walkthrough + what works (1 faqe)

- 5–6 hapa të demos, secili me thirrjen e API-së që e bën ✏️. Hapat janë të njëjtë me videon (seksioni B), sepse juria i krahason.
- **Tabela "Works / Mocked / Not built".** Duhet të jetë e ndershme. Gjithçka në video duhet të jetë në kolonën "Works" ose të shënohet "mocked".
- Si ta ekzekutojë juria: linku i repo-s, `docker compose up`, një komandë për të mbushur të dhënat demo dhe linku në explorer-in e Shadownet.

### Faqja 4: User, buyer and adoption (1 faqe)

- **Përdoruesi dhe blerësi me emër** ✏️. Për OraZero: nënshkruesi është CISO, verifikuesi është BQK, paguan institucioni financiar.
- **Prova e interesit:** letra e interesit ose citati, me emër dhe datë (shih [LETRAT-E-INTERESIT.md](LETRAT-E-INTERESIT.md)). **Asnjë letër që s'e kemi.**
- **Pse paguajnë:** rregulli në fuqi, afati dhe gjoba ose rreziku.
- **Çmimi dhe pilot-i:** p.sh. €400/muaj për firmë të vogël, €1,200/muaj për bankë, + €1,500 setup. Piloti 3-mujor në T1 2027.
- **Rruga për t'i arritur:**
  - 3 hapa konkretë me data;
  - tregu më pas: Ballkani Perëndimor dhe DORA në BE.
- **Ekipi:** emrat dhe rolet, 1 rresht.

### Lista e kontrollit para dorëzimit

- [ ] Çdo pretendim në raport shihet në video ose në repo.
- [ ] Çdo burim ka link. Rastet e mashtrimit përshkruhen si "alleged".
- [ ] Repo-ja ka README me hapat e ekzekutimit, dhe juria ka qasje nëse repo-ja është private.
- [ ] Raporti ka max 4 faqe, në template-in e Compellio-s.
- [ ] Dorëzohet të dielën më 13 dhjetor **para orës 20:00**, jo në 23:59.

---

## B. Videoja (2:00)

Rregulla:

- **Pamje ekrani reale**, me zë mbi të. Pa slajde të gjata.
- Çdo hap tregon një thirrje të Registry-t që punon vërtet.
- Xhirohet në **Shadownet**.
- Titrat shkruhen në anglisht.

| Koha | Çka shihet | Çka thuhet (shembull për OraZero ✏️) |
|---|---|---|
| 0:00–0:15 | Neni 31.10 në ekran | "4 hours from discovery. Today the proof is an email." |
| 0:15–0:35 | Banka demo, sulmi zbulohet në 02:14, vulat e log-eve për çdo orë | "Every hour, a fingerprint of the logs is sealed in the Registry." |
| 0:35–1:00 | Incidenti krijohet (`POST`), analisti dhe CISO aprovojnë (`PUT` ×2), raporti vuloset | "Each step is a new version, signed by who did it. 4 h met: 1 h 52 m." |
| 1:00–1:25 | Admini e ndryshon zbulimin në 04:30 dhe fshin një rresht log-u → verifikuesi del 🔴 | "The checksum on-chain no longer matches. Here is the original." |
| 1:25–1:45 | Pamja e BQK-së: vetëm fushat e kërkuara; `find` "open past 72 h" | "The regulator checks the clock without seeing customer data." |
| 1:45–2:00 | Linku në explorer, letra ose citati, çmimi | "[Institucioni] will evaluate a pilot in Q1 2027." |

Për **Urën** ndiqni demon te [PROMISING-IDEAS.md](PROMISING-IDEAS.md#2-ura-the-certificate-bridge-c1):

1. lëshohet certifikata;
2. skanimi del 🟢;
3. PDF-ja e ndryshuar del 🔴;
4. "valid today but not on 16 Oct";
5. kontrolli në grup i 30 kodeve.

Për **Gjurmën e Pronës**:

1. vuloset kutia e arkivit;
2. shfaqet "vendimi i 1960";
3. kontrolli i noterit del 🔴.

**Para xhirimit:** të dhëna demo pa emra realë. Asnjë fytyrë a emër i vërtetë pa leje.
