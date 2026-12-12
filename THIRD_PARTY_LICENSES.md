# Third-party software (A12)

Runtime dependencies of `web/` (versions pinned in `web/package-lock.json`):

| Package | Version | Licence |
|---|---|---|
| next | 15.5.29 | MIT |
| react, react-dom | 19.3.1 | MIT |
| viem | 2.58.13 | MIT |
| pg | 8.16.3 | MIT |
| pdf-lib | 1.17.1 | MIT |
| pdfjs-dist | 6.5.438 | Apache-2.0 |
| fflate | 0.8.4 | MIT |
| qrcode | 1.5.4 | MIT |
| lucide-react | 1.90.0 | ISC |
| sonner | 2.0.8 | MIT |

Fonts, committed in `web/app/fonts/` and loaded with `next/font/local` (no download at build or run time). All SIL Open Font License 1.1; the licence text sits next to the files:

| Font | Source | Licence file |
|---|---|---|
| Public Sans (400, 500, 600, 700) | github.com/uswds/public-sans (release v2.001, `fonts/webfonts`) | `OFL-PublicSans.txt` |
| Source Serif 4 (variable) | github.com/adobe-fonts/source-serif (release 4.005R) | `OFL-SourceSerif4.txt` |
| JetBrains Mono (400, 500, 600) | github.com/JetBrains/JetBrainsMono (release v2.304) | `OFL-JetBrainsMono.txt` |

Services started by `docker-compose.yml` (images pinned by digest, used unmodified, called over HTTP/JSON-RPC only):

| Image | Licence |
|---|---|
| `ghcr.io/compellio/dcap-web:v0.0.9` (Compellio Registry, DCAP.Web) | GPL-3.0 (called over HTTP only; none of its code is copied into this repo) |
| `ghcr.io/foundry-rs/foundry` (Anvil) | MIT / Apache-2.0 |
| `postgres:16-alpine` | PostgreSQL Licence |
| `node:22-alpine` (base of `web/Dockerfile`) | MIT (Node.js) |
