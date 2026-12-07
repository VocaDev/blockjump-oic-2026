# CertiChain (C1)

**Slogani:** *Trust Every Credential. Verify in Seconds.*

Status: ⚪ ide e re (7 Dhjetor 2026), ende pa diskutim në ekip. Rreshti #44 te [ALL-IDEAS.md](ALL-IDEAS.md).

> Shënim: CertiChain mbulon të njëjtën fushë si **Ura** (#1, [IDEA-1-CERTIFICATE-SAAS.md](IDEA-1-CERTIFICATE-SAAS.md)). Ekipi duhet të vendosë nëse do t'i bashkojë apo do ta mbajë CertiChain si version më vete.

## Koncepti

Një platformë digjitale për **lëshimin, ruajtjen dhe verifikimin** e diplomave dhe certifikatave akademike përmes blockchain.

## Problemi që zgjidhim

Imagjino këtë situatë:

- Një student aplikon për punë në Gjermani dhe dorëzon një certifikatë të lëshuar nga një universitet në Kosovë.
- Punëdhënësi duhet të kontaktojë universitetin për të verifikuar nëse dokumenti është autentik.
- Ky proces mund të marrë kohë dhe krijon hapësirë për dokumente të falsifikuara.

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
