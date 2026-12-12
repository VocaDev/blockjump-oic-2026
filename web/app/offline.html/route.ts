// The offline fallback page the service worker serves (public/sw.js precaches /offline.html). A route, not a static file,
// so the app name comes from lib/brand.ts like everywhere else.
import { APP_NAME } from "@/lib/brand";

export const dynamic = "force-static";

const html = `<!DOCTYPE html>
<html lang="sq">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#070b1f">
<title>Pa lidhje · ${APP_NAME}</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; font: 16px/1.5 "Public Sans", system-ui, sans-serif; color: #1d2b26; background: #f9faf9; }
  main { max-width: 420px; }
  h1 { font: 600 1.6rem/1.2 "Source Serif 4", Georgia, serif; margin: 16px 0 8px; }
  p { margin: 0 0 12px; color: #55625d; }
  hr { border: 0; border-top: 1px solid #dde3e0; margin: 20px 0; }
  button { font: inherit; font-weight: 600; padding: 10px 16px; min-height: 44px; border-radius: 4px; border: 1px solid #1e5c45; background: #1e5c45; color: #fff; cursor: pointer; }
  img { display: block; }
</style>
</head>
<body>
<main>
  <img src="/pwa-icon/any-192" width="56" height="56" alt="">
  <h1>Nuk ka lidhje: një certifikatë mund të verifikohet vetëm online</h1>
  <p>Verifikimi kërkon lidhje: rezultati lexohet gjithmonë nga Registry dhe zinxhiri, kurrë nga një kopje e ruajtur në telefon.</p>
  <hr>
  <h1 lang="en" style="font-size:1.25rem">You are offline: a certificate can only be checked online</h1>
  <p lang="en">The result always comes from the Registry and the chain, never from a copy stored on the phone.</p>
  <button onclick="location.reload()">Provo përsëri / Try again</button>
</main>
</body>
</html>
`;

export function GET() {
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
