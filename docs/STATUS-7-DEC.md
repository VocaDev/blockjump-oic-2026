# Ku jemi, 7 dhjetor 2026 (mbrëmje)

> Faqja që duhet ta lexojë i gjithë ekipi. **Ideja ende NUK është e mbyllur.** Afati: e diel, 13 dhjetor, 23:59 CET.

## Top 3 tani

| # | Ideja | Sfida | Në një fjali | Detajet |
|---|---|---|---|---|
| 1 | **Ura + CertiChain** | C1 | Platformë SaaS: shkollat, kurset dhe fakultetet lëshojnë certifikata me QR; punëdhënësit dhe institucionet i verifikojnë. Veçantia: "i vlefshëm në ditën X" (a ishte lëshuesi i akredituar atë ditë) | [research/Z9](research/Z9-ura-certichain-merge.md), [research/Z8](research/Z8-ura-vs-platforms.md) |
| 2 | **Pasaporta e Pajisjes** | C3 | Çdo laptop, server ose disk ka pasaportë; çdo dorëzim nënshkruhet nga të dyja palët, plus prova e fshirjes | [research/Z10](research/Z10-c3-asset-tracking.md) |
| 3 | **Zinxhiri i Ftohtë** | C2 | Mishi dhe qumështi: çdo hap nënshkruhet nga kush e bën, temperatura vuloset, mostrat zgjidhen rastësisht | [research/Z5](research/Z5-cold-chain.md) |

- **OraZero u hoq.** Një profesor e quajti "timestamp i komplikuar".
- **Ura mbetet kandidati kryesor, por nuk është e mbyllur.** Rivalët e çdo sfide i kemi shqyrtuar në [Z11 (C1)](research/Z11-c1-rivals.md), [Z12 (C2)](research/Z12-c2-rivals.md) dhe [Z13 (C3)](research/Z13-c3-rivals.md).
- **C3 ka vetëm 3 rivalë**, dhe askush s'merret me pajisje. **C1 ka 5 rivalë**, por askush s'bën "i vlefshëm në ditën X".

## Çka po ndodh me njerëzit jashtë ekipit

| Kush | Çka | Statusi |
|---|---|---|
| Universiteti (UMIB) | Letër interesi jo-detyruese për Urën, synohet deri më 10 dhjetor | E kërkuar ([issue #8](https://github.com/VocaDev/blockjump-oic-2026/issues/8)); **ende pa u marrë** |
| Eksperti i blockchain-it (përmes një ndihmësi) | Sugjerime, rishikim i dizajnit dhe sigurisë, bisedë 30 min, mendim me shkrim | Përmbledhja: [PER-EKSPERTIN-7-DEC.md](PER-EKSPERTIN-7-DEC.md). Emaili është gati si draft te Genti |

## Çka duhet të bëjmë

1. **Vendimi:** zgjedhim mes Urës dhe Pasaportës së Pajisjes, pasi të kemi një përgjigje nga një përdorues real (UMIB, kolegji ose një firmë IT).
2. **Nesër nis ndërtimi**, cilado ide të jetë: Registry lokal me Docker, 3 versione të vulosura si test i parë.
3. **Nga rivalët kopjojmë:** versionin e Registry-t të fiksuar, smoke test kundër Registry-t real, Shadownet me kosto të matur, videon dhe raportin në repo, dhe një komandë të vetme për ta nisur projektin.

## Login dhe kriteret e organizatorëve (7 dhjetor, natën)

- **Login (plani):** lëshuesi ka llogari me role (`admin` dhe `issuer_staff`); punëdhënësi ka llogari për verifikim me listë CSV, verifikimet e ruajtura dhe log auditimi. **Verifikimi i një certifikate mbetet publik, pa login dhe pa wallet.** Detajet: [Z15](research/Z15-why-platforms-win.md).
- **A i plotësojmë kriteret?** Jo ende. Pa integrim me Registry, projekti nuk vlerësohet fare. Rreziqet kryesore: (1) s'kemi kod; (2) **pranueshmëria e UMIB-së nuk është konfirmuar** (brief-i përmend "University of Prishtina students"), dhe formulari i aplikimit duhet dorëzuar; (3) raporti me shabllonin e vërtetë (3 seksione), video, repo. Lista e plotë dhe 5 pyetjet për Discord: [Z16](research/Z16-organiser-criteria-check.md).
