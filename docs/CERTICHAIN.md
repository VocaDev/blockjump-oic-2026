# CertiChain (C1)

**Slogani:** *Trust Every Credential. Verify in Seconds.*

Status: ⚪ ide e re (7 Dhjetor 2026), ende pa diskutim në ekip. Rreshti #44 te [ALL-IDEAS.md](ALL-IDEAS.md).

> Shënim: CertiChain mbulon të njëjtën fushë si **Ura** (#1, [IDEA-1-CERTIFICATE-SAAS.md](IDEA-1-CERTIFICATE-SAAS.md)). Ekipi duhet të vendosë nëse do t'i bashkojë apo do ta mbajë CertiChain si version më vete.

Shenjat: ✅ faqja ose skedari i burimit u lexua · ⚠️ vetëm përmbledhje kërkimi · ❓ e pakonfirmuar (si në gjithë repon). Rastet e mashtrimit janë akuza, përveç kur thuhet ndryshe.

## Koncepti

Një platformë digjitale për **lëshimin, ruajtjen dhe verifikimin** e diplomave dhe certifikatave akademike përmes blockchain.

## Problemi që zgjidhim

Imagjino këtë situatë:

- Një student aplikon për punë në Gjermani dhe dorëzon një certifikatë të lëshuar nga një universitet në Kosovë.
- Punëdhënësi duhet të kontaktojë universitetin për të verifikuar nëse dokumenti është autentik.
- Ky proces mund të marrë kohë dhe krijon hapësirë për dokumente të falsifikuara.

### Rastet nga Kosova (me burim)

Burimet janë marrë nga [LANDSCAPE.md](LANDSCAPE.md), ku janë lexuar më parë nga ekipi.

- **Nuk ka regjistër qendror** për diploma apo certifikata dhe as shërbim verifikimi; njerëzit shkojnë te noteri për kopje të vërtetuara ✅. Një policy brief i WeBER (Dhjetor 2025) i rekomandon Ministrisë një regjistër qendror, "duke filluar me verifikimin digjital" ✅. [WeBER brief](https://weber-new.s3.us-west-2.amazonaws.com/wp-content/uploads/2026/01/20110132/WeBER-Brief-Digitalisation-of-Education-Credentials-Kosovo-Policy-Lab-2.pdf)
- **Platforma për njohjen e diplomave (NARIC)** është jashtë funksionit që nga marsi 2025, pas rrjedhjes së të dhënave ✅ (Prishtina Insight).
- **KEK, Dhjetor 2024** ✅: HR-i e dërgoi regjistrin e **471 kandidatëve** te shkollat lëshuese për t'i kontrolluar me dorë; një shkollë profesionale tha që dokumentet "nuk janë lëshuar nga ky institucion". Me një skanim, përgjigjja do të vinte në sekonda. [Periskopi](https://periskopi.com/en/2024/12/competition-scandal-false-diplomas-kek-acknowledges-candidates-applying-forged-diplomas)
- **Prizren, Gusht 2026** ✅: një qendër e paakredituar dyshohet të ketë lëshuar rreth **1,679 diploma** profesionale që nga 2019, rreth €300 secila; pronari u arrestua. [Lajmi](https://lajmi.net/leshohen-rreth-1679-diploma-per-aftesim-profesional-pa-trajnime-perfitimi-dyshohet-500-mije-euro-arrestohet-pronari-i-qendres-ne-prizren/)
- **Gjermania dhe vizat, Mars 2023** ✅: certifikatat e falsifikuara të gjuhës gjermane janë të parat në listën e policisë për dokumentet e falsifikuara për viza. Kjo e lidh drejtpërdrejt skenarin "student që aplikon në Gjermani" me një problem real. [Periskopi](https://periskopi.com/en/2023/3/kosovars-counterfeiting-documents-visa-application-languages-frequent-banking-mirrors)

## Zgjidhja jonë

1. **Universiteti** lëshon certifikatën digjitale dhe e regjistron përmes **Compellio Registry API**.
2. **CertiChain** gjeneron një dokument digjital me identifikues unik dhe **QR Code**.
3. **Punëdhënësi** skanon QR Code dhe kontrollon vlefshmërinë e certifikatës.
4. **Rezultati i verifikimit:** **Verified**: të dhënat përputhen me regjistrimin autentik.

**Privatësia:** të dhënat personale nuk publikohen drejtpërdrejt në blockchain. Regjistrojmë një identifikues dhe **hash-in** e dokumentit, ndërsa dokumenti ruhet në mënyrë të kontrolluar.

## Teknologjitë

Nuk kemi nevojë të ndërtojmë blockchain-in nga zero. Compellio na ofron Registry API dhe një blockchain lokal testues.

### Arkitektura e propozuar

```
React + Vite (Frontend)
  Dashboard, formularë, QR Code, verifikimi
        │
        ▼
Node.js + Express (Backend)
  Validimi, autentikimi, komunikimi me API
        │
        ▼
Compellio Registry API
  Krijimi dhe verifikimi i Tokenised Asset Records (TAR)
        │
        ▼
Blockchain: Local Test Chain
  Ruajtja e checksum-it përmes smart contracts
```

| Teknologjia | Përdorimi |
|---|---|
| React + Vite | Ndërfaqja |
| Tailwind CSS | Dizajni |
| Node.js + Express | Backend |
| Compellio Registry API | Regjistrimi i certifikatave |
| Docker Desktop | Ekzekutimi i blockchain-it lokal |
| QR Code | Verifikimi i shpejtë |
| GitHub | Kodi dhe bashkëpunimi |

**Sqarim teknik:** Compellio e regjistron JSON-in jashtë blockchain-it dhe vendos hash-in e tij në smart contract. Kjo na lejon të verifikojmë integritetin pa publikuar dokumentet personale në blockchain. Detajet e Registry-t: [REGISTRY.md](REGISTRY.md).

**Dokumentacioni teknik:**

- Compellio Registry API (GitHub)
- Compellio Asset Explorer
- Dokumentacioni zyrtar dhe udhëzuesit e konkursit

## Funksionalitetet e prototipit

Dy pjesë kryesore: **University Dashboard** dhe **Public Verification Portal**.

### University Dashboard (Issuer)

- Regjistrimi i certifikatave.
- Shtimi i emrit të studentit dhe institucionit.
- Gjenerimi i identifikuesit unik.
- Regjistrimi në Compellio.
- Shfaqja e historikut dhe statusit.
- Revokimi i certifikatave.

### Public Verification Portal (Verifier)

- Skanimi i QR Code.
- Kërkimi me ID të certifikatës.
- Kontrollimi i regjistrimit në blockchain.
- Kontrollimi i integritetit të dokumentit.
- Shfaqja e statusit: **Valid**, **Revoked** ose **Invalid**.

## Veçoria dalluese: Revocation & Version History

Nëse një universitet revokon një certifikatë, versioni i vjetër mbetet i lexueshëm, por verifikimi i statusit aktual tregon se certifikata është **revokuar**. Kjo përputhet me modelin e versionimit të Compellio.

## Si e përdorim Compellio Registry-n

Detajet dhe burimet: [REGISTRY.md](REGISTRY.md). Një **TAR** është një regjistrim (një smart contract për secilin); çdo **version** i ri ruan checksum-in e vet në zinxhir.

| Regjistrimi (TAR) | Versionet | Të dhënat personale |
|---|---|---|
| `ISSUER`: një për çdo universitet ose institucion | aktiv → pezulluar → rikthyer | kontaktet mbeten në aplikacionin tonë |
| `CERT`: një për çdo certifikatë | lëshuar (`POST`) → korrigjuar (`PUT`) → revokuar (`PUT`) | emri, numri personal dhe nota si fingerprint-e me salt, jo si tekst |

- **Verifikimi:** faqja publike llogarit SHA-256 të JSON-it dhe e krahason me `getChecksum(version)` direkt nga kontrata e regjistrimit. Kështu verifikuesi nuk ka nevojë të na besojë as ne, as Compellio-n.
- **Revokimi = version i ri me `PUT`**, jo `DELETE`. Versionet e vjetra lexohen me `GET /version/<id>:<n>`.
- **Koha:** API-ja nuk jep timestamp; koha merret nga blloku i eventit `Updated` në zinxhir ✅.

### Kufizimet e Registry-t lokal (sipas [REGISTRY.md](REGISTRY.md), të testohen ditën e parë)

- **Porti është 6060**, jo 8080 siç thotë udhëzuesi (v0.0.9) ✅.
- **Fushat e fshehura (`sd`) dhe `DELETE` nuk punojnë lokalisht**: privatësinë e bëjmë vetë (fingerprint-e me salt) dhe nuk e demonstrojmë fshirjen.
- **`find` kërkon si nënvarg në gjithë JSON-in** (`CERT-1` gjen edhe `CERT-10`): kërkojmë me ID dhe mbajmë indeksin tonë ⚠️.
- **Checksum-i është SHA-256 i JSON-it ashtu siç dërgohet**, jo JCS: dërgojmë vetë JSON kanonik ✅.
- **`PUT` mund të kthejë 201 edhe kur shkrimi në zinxhir dështon**: pas çdo shkrimi lexojmë `totalVersions()` dhe `getChecksum()` dhe i krahasojmë ⚠️.
- **Një shkrim në një kohë**: shkrimet i vendosim në radhë (queue).
- **Një wallet nënshkruan gjithçka lokalisht**: "kush e lëshoi" e garanton aplikacioni ynë; këtë e themi hapur në raport.
- **Video demo në Shadownet** (testnet publik), sepse kohët e blloqeve në zinxhirin lokal i kontrollojmë ne dhe nuk provojnë asgjë për një të jashtëm ⚠️.

## Pse blockchain (për një juri skeptike)

Ka shumë lëshues (universitete, qendra private, shkolla gjuhësh) dhe asnjë regjistër të përbashkët. Një databazë e zakonshme që e mbajmë ne vetëm e zhvendos besimin te ne. Me checksum-e në zinxhir, **as ne nuk mund ta ndryshojmë apo ta pasdatojmë në heshtje një certifikatë**, dhe prova mbetet edhe nëse lëshuesi (ose ne) mbyllemi.

## Kush e përdor dhe kush paguan (30% e pikëve)

- **Lëshuesit paguajnë** (për certifikatë ose mujore): fitojnë besueshmëri dhe kursejnë kohën e thirrjeve për verifikim. **Verifikimi është falas** për punëdhënësit, HR-in, ambasadat dhe shkollat.
- **Pilot:** UIBM. Koordinatori i UIBM-së, pasi u konsultua me zyrën e studentëve, i quajti diplomat "shumë relevante dhe të nevojshme" dhe ofroi bashkëpunim (26 Nëntor). Ky kontakt është i ekipit, nga kartela e Ura-s ([PROMISING-IDEAS.md](PROMISING-IDEAS.md)).
- **Përdoruesi verifikues:** KEK (471 kandidatë të kontrolluar me dorë) dhe punëdhënësit jashtë vendit.
- **Hapi tjetër:** letër interesi nga UIBM deri më 10 Dhjetor; 2-3 ofrues privatë (shkollë gjuhësh, akademi ICT) për një letër të dytë.

## Konkurrentët

- **Globalë:** Accredible ($45/muaj, me blockchain) ✅, Sertifier (falas deri në 25, $750/vit për 500) ✅. Asnjë konkurrent lokal nuk u gjet ([LANDSCAPE.md](LANDSCAPE.md)).
- **Në garë (C1 ka 5 repo publike, sfida më e mbushur)**, sipas [COMPETITORS-6-DEC.md](COMPETITORS-6-DEC.md):
  - `ertihoxha5/vertetify`: më i plotësi, por **pa `PUT`, pa revokim dhe pa versione** në Registry.
  - `donjetajashari05/blockjump-verifiable-diplomas`: ka `PUT` dhe historik, por pa blerës dhe pa teste.
  - `ethanhunthere/sequent` dhe `albiosbeqiraj-cmd/fiek-verify`: pa revokim ose vetëm skelet.
- **Avantazhi ynë:** revokimi me historik versionesh, QR që punon në letër, faqe verifikimi pa login në shqip / anglisht / gjermanisht, dhe një pilot real (UIBM).

## Kufizimet e ndershme

- Një lëshues i akredituar por i pandershëm mund të certifikojë dikë që nuk ka ndjekur kursin; registry-ja provon *kush* e lëshoi dhe *kur*, jo që personi e meritonte.
- C1 është sfida më e mbushur (5 rivalë), prandaj duhet treguar diçka që të tjerët nuk e kanë: revokimi dhe "i vlefshëm në datën X".

## Krahasimi me Ura (#1)

| | CertiChain | Ura |
|---|---|---|
| Lëshuesit | universitetet | universitetet + kurse, akademi, shkolla gjuhësh |
| Statuset | Valid · Revoked · Invalid | valid · forged · revoked · backdated |
| Kontrolli i akreditimit | jo | po ("i akredituar në atë datë?") |
| Kontrolli në grup për HR | jo | po (rasti KEK) |
| Arkitektura e detajuar (React, Express, Docker) | po | jo ende |

**Propozim:** arkitektura dhe ndarja Issuer / Verifier e CertiChain mund të bëhen baza teknike e Ura-s, ose CertiChain mbetet version më i thjeshtë (vetëm diploma universitare) nëse ekipi zgjedh C1. Vendimi është i ekipit.
