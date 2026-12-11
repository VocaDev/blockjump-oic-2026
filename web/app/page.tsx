// Home: the two ways in. Checking needs no account; issuers, accreditors and employers log in.
import Link from "next/link";
import "@/components/verdict/verdict.css";

export default function Home() {
  return (
    <div className="vr-shell">
      <main className="vr-main" style={{ maxWidth: 640, paddingTop: 48 }}>
        <div className="vr-logo" style={{ fontSize: 34 }}>Ura</div>
        <p className="vr-sub" style={{ fontSize: 16 }}>
          Certifikata që kushdo i verifikon me një skanim · Certificates anyone can check with one scan
        </p>
        <section className="vr-card">
          <h2>Verifiko një certifikatë · Check a certificate</h2>
          <p className="vr-hint" style={{ marginTop: 0, marginBottom: 12 }}>
            Pa llogari. Skanoni QR-në ose shkruani kodin. · No account: scan the QR or type the code.
          </p>
          <Link className="vr-btn" href="/v">Verifiko · Check →</Link>
        </section>
        <section className="vr-card">
          <h2>Hyrja · Log in</h2>
          <p className="vr-hint" style={{ marginTop: 0, marginBottom: 12 }}>
            Institucionet, akreditori dhe punëdhënësit. · Issuers, the accreditor and employers.
          </p>
          <Link className="vr-btn ghost" href="/login">Hyr · Log in →</Link>
        </section>
        <p className="vr-foot" style={{ padding: 0 }}>Built on the Compellio Registry · BlockJump Open Innovation Challenges 2026</p>
      </main>
    </div>
  );
}
