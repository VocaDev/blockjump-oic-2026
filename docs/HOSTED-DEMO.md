# Tringa’s hosted demo setup

Use a dedicated Supabase project and a Render Blueprint. Render runs the Next.js app and a private copy of the organizer’s Registry. Supabase holds application data. The Registry signs with the team’s test wallet and records checksums on Etherlink Shadownet. The verifier reads the live record and chain on each check.

Landing page samples: set `NEXT_PUBLIC_SAMPLE_CODES` on the web service (comma-separated, each code optionally followed by `:valid`, `:revoked` or `:changed`, for example `DPM-AAAA-BBBB:valid,DPM-CCCC-DDDD:revoked`) to show links to real seeded certificates; it is baked in at build time, so changing it redeploys. Without it the "Try it now" section is hidden on a hosted build (the `MOCK-*` demo is for local and mock mode only).

The hosted demo shows the one-click demo-login buttons (`DEMO_MODE=1`, `NEXT_PUBLIC_DEMO_MODE=1` in `render.yaml`), so judges can try every role. The team wallet pays for each write (testnet XTZ).

## Free plan (`render.yaml`, nothing to pay)

Render's free plan has no private services and no disks, so `render.yaml` runs **one free web service** built from
[deploy/render-free](../deploy/render-free): the Compellio Registry runs inside the same container on `127.0.0.1` only (never
reachable from the internet), its files are copied to Supabase after every write (a write is confirmed to the app only once they are saved) and restored on each start, `db/migrations` run on every start (a database made from an older `db/init.sql` catches up), and the demo
data is **seeded by itself on the first start** (free services have no Shell). CI (`render-free.yml`) tests this under the free
limits (512 MB, 0.1 CPU), including a restart with an empty filesystem followed by a revocation of a record made before it.

1. Supabase: step 1 below, unchanged.
2. Render: **New → Blueprint**, repository `VocaDev/blockjump-oic-2026`, branch `main`, Blueprint file `render.yaml`. One service,
   `diplomark`, plan Free.
3. Enter `DATABASE_URL`, `URA_STAFF_PASSWORD` (16+ characters) and `DCAP__PrivateKey` (wallet custodian). `URA_KEY_ENCRYPTION_KEY` is
   generated; never change it. **Apply.**
4. The first start builds the image (about 10 minutes), then seeds Shadownet (a few minutes). In **Logs**, wait for
   `[start] seed finished and saved`; the demo codes and the employer CSV are printed just above it, and again after every
   later start. The QR links use the service's own URL (`RENDER_EXTERNAL_URL`), so post that URL in #72.
5. Email codes: school email verification (Mailpit) works in the local demo only (Mailpit at http://localhost:8025). The
   free container has no mail server: on the hosted demo the seeded schools are already verified, and sending codes to new
   schools needs an email provider later.
6. Limits: the service sleeps after 15 minutes without visits; the first visit afterwards takes about a minute. Open the
   site a few minutes before a demo. Free instance hours are limited per month, which is enough for one service.

## Paid plan (`render.paid.yaml`)

1. **Create the database.** In Supabase, create a fresh project for Diplomark. Disable the Data API in project settings before creating the tables. In SQL Editor, run [db/init.sql](../db/init.sql) once. For an existing Diplomark database created before saved designs, apply [the template migration](../db/migrations/001-templates.sql) instead. The app uses its own server-side login and PostgreSQL connection. In **Connect → Session pooler**, copy the port 5432 PostgreSQL URI, substitute the URL-encoded database password, and add `?uselibpqcompat=true&sslmode=require` at the end. The `uselibpqcompat=true` part matters: without it the app's PostgreSQL driver treats `sslmode=require` as full certificate verification, and the connection fails with `self-signed certificate in certificate chain` (Supabase signs with its own CA). [Supabase connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres)

2. **Import the deployment.** In Render, choose **New → Blueprint**, connect the team's GitHub repository, select the `main` branch (it contains everything from the old `codex/backend-integration` branch), and use [render.paid.yaml](../render.paid.yaml) as the Blueprint file. Review the quoted charges for the two compute instances and persistent disk before applying. Give Render access to this repo if prompted. [Render Blueprints](https://render.com/docs/blueprint-spec)

3. **Enter the three private values in Render.** Set `DATABASE_URL` to the Supabase URI and `URA_STAFF_PASSWORD` to a private password of at least 16 characters. On the private Registry service, have the wallet custodian set `DCAP__PrivateKey` for the team’s funded Shadownet address, `0xde9B246E61F417510BB05A3F2D5c9013645Fd4C8`. The Blueprint generates `URA_KEY_ENCRYPTION_KEY` (it encrypts each platform-held school signing key; a school that holds its own key keeps it in its browser); never change it afterwards, or the pilot schools can no longer sign. Use Render's secure configuration fields. Keep these values out of GitHub, screenshots and chat. The Blueprint supplies the chain ID, RPC, private routing, real API mode and storage mount. [Organizer’s Registry guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)

4. **Fix the QR destination, then seed once.** The agreed public URL is `https://diplomark.onrender.com` (the Render name of the web service; issue #72). If that subdomain is already taken, Render adds a short suffix (for example `ura-certificates-x1y2.onrender.com`): use the URL shown on the service page, post it in #72, and seed only then (Diplomark reads it from `RENDER_EXTERNAL_URL`). Never change it after seeding: the URL is inside every hashed PDF. Wait for both services to be live. Open the web service’s permanent HTTPS URL and check `/v`. By default Diplomark embeds that Render URL into PDFs. If using a custom domain, set `NEXT_PUBLIC_VERIFY_BASE` on the web service and redeploy before seeding. In the **web service’s Render Shell**, from the repo root, run `node scripts/seed.mjs`. This uses test coins to register the profiles, the demo schools and their synthetic certificates. Save the printed codes and employer CSV. The seed records completed steps in Postgres. Record the public wallet balance before and after for the report.

5. **Give Genti the public URL and one verification code.** Open `/v/CODE` on mobile data. Open Advanced and follow the Shadownet explorer link. Sign in at `/login` with `staff@college-a.demo` and the private staff password, issue a fresh synthetic certificate, download its PDF and scan its QR. Record a valid check, an edited-PDF rejection and a revocation. The employer account is `hr@employer.demo`. Use the seed’s CSV for its bulk check. Credentials for the filming team belong in a private channel.

Keep the two services, their database and the same QR hostname available through judging. The app serves live updates directly. The separate Vercel static-index setup in the original plan is optional for this deployment.

## Submission

Genti needs the registered team name, lead email, member roles, a shareable report PDF on the official template (four pages maximum), a working repository link with judge access, and a shareable video link (two minutes maximum). Test the links while signed out. The official cutoff is **Sunday, December 13, 2026 at 23:59 CET**. [Challenge materials](https://kutia.net/block-jump-kosovo/open-innovation-challenges/) · [Project submission form](https://docs.google.com/forms/d/e/1FAIpQLSfWoL2eKfoWZYGw-8lBw7BLp3uMek068qo1zPv440q7vHuJIA/viewform)
