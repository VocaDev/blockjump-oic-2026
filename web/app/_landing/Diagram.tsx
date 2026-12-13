"use client";
// Landing section "Si mbrohet një certifikatë" (#101, design V1 in docs/design/landing-trust-diagram on the design branch).
// Four steps on one line, then a fork into three outcomes. It plays once (about 8 s) when it scrolls into view and
// then rests on the final state; "Shiko përsëri" replays it. No loops.
// The final state is the default CSS, so without JavaScript or with prefers-reduced-motion the finished diagram shows
// and there is no replay button. The `dg-js` class (added only when motion is allowed) pauses every animated part on
// its first frame until `dg-play` is added.
// Copy stays true to the system (NOTES.md on the design branch): the QR checks the registry, the PDF also checks the
// paper; no name, birth date or grade on the registry; the hashes are real SHA-256 values of a demo text, not chain data.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLang } from "../issuer/_ui/lang";

const v = (vars: Record<string, string>) => vars as CSSProperties;
const H_OK = "6b79fe60…df1d";
const H_BAD = "1ef70125…f5fb";

export function TrustDiagram() {
  const { L } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMotion(true);
  }, []);

  function play() {
    const el = root.current;
    if (!el) return;
    el.classList.remove("dg-play");
    el.classList.add("dg-reset");
    void el.offsetWidth; // restart the CSS animations
    el.classList.remove("dg-reset");
    el.classList.add("dg-play");
  }

  useEffect(() => {
    if (!motion) return;
    const flow = root.current?.querySelector(".dg-flow");
    if (!flow) return;
    if (!("IntersectionObserver" in window)) { play(); return; }
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) { io.disconnect(); play(); }
    }, { rootMargin: "0px 0px -30% 0px" });
    io.observe(flow);
    return () => io.disconnect();
  }, [motion]);

  return (
    <div className={`dg-wrap ${motion ? "dg-js" : ""}`}>
      <div className="p-head dg-head">
        <h2 id="sec-title">{L("Si mbrohet një certifikatë, nga shkolla te punëdhënësi", "How a certificate is protected, from the school to the employer")}</h2>
        <p>{L("Në regjistrin publik shkon vetëm gjurma e dokumentit. Kushdo e krahason dokumentin me të.", "Only the document's fingerprint goes into the public registry. Anyone can compare the document with it.")}</p>
      </div>
      {motion && <button type="button" className="u-btn ghost dg-replay" onClick={play}>{L("Shiko përsëri", "Watch again")}</button>}

      <div className="dg" ref={root}>
        <ol className="dg-flow">
          <li className="dg-step" style={v({ "--t": ".2s" })}>
            <span className="dg-node" aria-hidden>1</span><span className="dg-seg" aria-hidden><i /></span><span className="dg-tok" aria-hidden />
            <div className="dg-body">
              <div className="dg-vis" aria-hidden>
                <div className="dg-doc"><small>Demo College A</small><b>{L("Certifikatë", "Certificate")}</b><span>Arbën Krasniqi</span><em>Nursing Assistant (Level 4)</em></div>
              </div>
              <h3>{L("Shkolla e lëshon diplomën", "The school issues the diploma")}</h3>
              <p>{L("Shkolla është e verifikuar: NUI-n dhe emailin e saj i kontrollon një verifikues.", "The school is verified: a verifier checks its business number (NUI) and its email.")}</p>
            </div>
          </li>
          <li className="dg-step" style={v({ "--t": "1.4s" })}>
            <span className="dg-node" aria-hidden>2</span><span className="dg-seg" aria-hidden><i /></span><span className="dg-tok" aria-hidden />
            <div className="dg-body">
              <div className="dg-vis" aria-hidden>
                <div className="dg-ledger">
                  <span className="dg-lh">{L("Regjistri publik", "Public registry")}</span>
                  <div className="dg-lr"><b>v1</b><code>{H_OK}</code></div>
                  <div className="dg-lr dim"><b>v2</b><span>{L("(bosh)", "(empty)")}</span></div>
                </div>
              </div>
              <h3>{L("Në regjistër shkon vetëm gjurma", "Only the fingerprint goes on the registry")}</h3>
              <p>{L("Një kod i shkurtër nga dokumenti, si version v1. Nuk ka emër, datëlindje apo notë.", "A short code made from the document, as version v1. No name, birth date or grade.")}</p>
            </div>
          </li>
          <li className="dg-step" style={v({ "--t": "2.6s" })}>
            <span className="dg-node" aria-hidden>3</span><span className="dg-seg" aria-hidden><i /></span><span className="dg-tok" aria-hidden />
            <div className="dg-body">
              <div className="dg-vis" aria-hidden>
                <div className="dg-pdf"><span>diploma.pdf</span><i>{L("ose skanon QR-në", "or scans the QR")}</i></div>
              </div>
              <h3>{L("Punëdhënësi e kontrollon", "The employer checks it")}</h3>
              <p>{L("Pa llogari. QR-ja kontrollon regjistrin; PDF-ja kontrollon edhe letrën.", "No account. The QR checks the registry; the PDF also checks the paper.")}</p>
            </div>
          </li>
          <li className="dg-step" style={v({ "--t": "3.8s" })}>
            <span className="dg-node" aria-hidden>4</span><span className="dg-seg s4" aria-hidden><i /></span><span className="dg-tok" aria-hidden />
            <div className="dg-body">
              <div className="dg-vis" aria-hidden>
                <div className="dg-cmp">
                  <div className="dg-ch ok"><span>{L("PDF-ja", "PDF")}</span><code>{H_OK}</code></div>
                  <div className="dg-ch ok"><span>{L("Regjistri", "Registry")}</span><code>{H_OK}</code></div>
                  <span className="dg-res">{L("= përputhen", "= they match")}</span>
                </div>
              </div>
              <h3>{L("Shfletuesi krahason gjurmët", "The browser compares the fingerprints")}</h3>
              <p>{L("Rillogarit gjurmën në pajisjen tuaj dhe e krahason me regjistrin publik.", "It recomputes the fingerprint on your device and compares it with the public registry.")}</p>
            </div>
          </li>
          <li className="dg-outs-wrap">
            <ul className="dg-outs">
              <li className="dg-out ok" style={v({ "--t": "5s", "--tn": "6.4s" })}>
                <span className="dg-node" aria-hidden>✓</span><span className="dg-st" aria-hidden><i /></span><span className="dg-tr" aria-hidden><i /></span>
                <div className="dg-body">
                  <p className="dg-lead">{L("Gjurmat janë të njëjta.", "The fingerprints are the same.")}</p>
                  <div className="dg-vd">{L("E vlefshme", "Valid")}</div>
                  <p className="dg-cap">{L("Provën e kontrollit e shkarkoni (.json) dhe e kontrolloni sërish, sa kohë regjistri arrihet.", "Download the proof of the check (.json) and check it again, as long as the registry can be reached.")}</p>
                </div>
              </li>
              <li className="dg-out bad" style={v({ "--t": "6.4s", "--tn": "7.5s" })}>
                <span className="dg-node" aria-hidden>✕</span><span className="dg-st" aria-hidden><i /></span><span className="dg-tr" aria-hidden><i /></span>
                <div className="dg-body">
                  <p className="dg-lead">{L("Dikush ndryshon një shkronjë në PDF.", "Someone changes one letter in the PDF.")}</p>
                  <div className="dg-pair" aria-hidden>
                    <div className="dg-ch bad"><span>{L("PDF-ja", "PDF")}</span><code>{H_BAD}</code></div>
                    <div className="dg-ch"><span>{L("Regjistri", "Registry")}</span><code>{H_OK}</code></div>
                  </div>
                  <div className="dg-vd">{L("Nuk është skedari origjinal", "Not the original file")}</div>
                </div>
              </li>
              <li className="dg-out bad" style={v({ "--t": "7.5s", "--tn": "7.5s" })}>
                <span className="dg-node" aria-hidden>✕</span><span className="dg-st" aria-hidden><i /></span>
                <div className="dg-body">
                  <p className="dg-lead">{L("Shkolla e revokon certifikatën.", "The school revokes the certificate.")}</p>
                  <div className="dg-mini" aria-hidden>
                    <div><b>v1</b><span>{L("Lëshuar", "Issued")}</span></div>
                    <div className="bad"><b>v2</b><span>{L("Revokuar", "Revoked")}</span></div>
                  </div>
                  <div className="dg-vd">{L("E revokuar", "Revoked")}</div>
                  <p className="dg-cap">{L("Versioni v1 mbetet i lexueshëm. Historia nuk fshihet.", "Version v1 stays readable. History is not erased.")}</p>
                </div>
              </li>
            </ul>
          </li>
        </ol>
      </div>
      <p className="dg-foot">
        {L("Gjurmat në shembull janë SHA-256 të vërteta të tekstit të një certifikate demo.", "The fingerprints in the example are real SHA-256 values of a demo certificate's text.")}{" "}
        <b>{L("Çfarë nuk provon:", "What it does not prove:")}</b>{" "}
        {L("që studenti e meritoi notën. Provon që kjo shkollë e verifikuar e ka lëshuar dokumentin ashtu siç është dhe që nuk e ka tërhequr.", "that the student earned the grade. It proves that this verified school issued the document exactly as it is and has not withdrawn it.")}
      </p>
    </div>
  );
}
