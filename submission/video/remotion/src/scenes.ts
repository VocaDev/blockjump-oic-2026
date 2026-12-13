// Timeline of the final cut. Times in seconds. One voice file per script line (submission/video-final-script.md).
export type Seg = { clip: string; from: number; to: number; rate: number };
export type Scene = {
  id: string; dur: number;
  kind: "clips" | "intro" | "honest" | "adoption" | "end";
  segs?: Seg[];
  voice?: { file: string; at: number; text: string; len: number; capLen?: number }[];
  chip?: string;
  nocap?: boolean;
};
const v = (file: string, at: number, len: number, text: string, capLen?: number) => ({ file, at, len, text, capLen });

export const SCENES: Scene[] = [
  { id: "intro", dur: 10.8, kind: "intro", voice: [
    v("vo-01a", 0.4, 1.87, "Printed at home."), v("vo-01b", 2.45, 1.87, "Handed to HR."),
    v("vo-01c", 4.55, 1.87, "Hired on a fake diploma.", 1.5), v("vo-01d", 6.4, 4.13, "This is Diplomark.", 1.5) ] },
  { id: "issue", dur: 12.7, kind: "clips", chip: "POST · Compellio Registry API",
    segs: [{ clip: "b_issue", from: 3.3, to: 10.3, rate: 2.5 }, { clip: "b_issue", from: 10.3, to: 19.0, rate: 1.7 }, { clip: "b_issue", from: 19.0, to: 28.5, rate: 2.0 }],
    voice: [v("vo-02", 0.3, 11.57, "A school signs in, fills in the details and checks the PDF. One click registers it with the Compellio Registry, and Diplomark reads it back from the chain before it says done.")] },
  { id: "explorer", dur: 10.5, kind: "clips", chip: "Etherlink Shadownet · a Tezos layer-two test network",
    segs: [{ clip: "c2_explorer_tx", from: 5.0, to: 19.0, rate: 1.33 }],
    voice: [v("vo-03", 0.3, 9.74, "Here is the record on the public Etherlink Shadownet explorer, a Tezos layer-two test network. This transaction wrote this certificate.")] },
  { id: "scan", dur: 8.2, kind: "clips", chip: "No app · no account",
    segs: [{ clip: "phone", from: 0, to: 3.4, rate: 1 }, { clip: "d_employer_verify", from: 20.5, to: 25.5, rate: 1.05 }],
    voice: [v("vo-04", 0.3, 7.54, "Anyone can scan the QR code on the certificate. No app, no account: the check opens in the browser.")] },
  { id: "advanced", dur: 10.2, kind: "clips", chip: "SHA-256 of the record = checksum on the chain",
    segs: [{ clip: "d_employer_verify", from: 27.5, to: 34.6, rate: 0.7 }],
    voice: [v("vo-05", 0.3, 9.77, "In Advanced, your browser hashes the record itself and compares it with the checksum on the chain. The PDF's fingerprint is inside that record.")] },
  { id: "byte", dur: 10.1, kind: "clips", chip: "One byte changed · same file size",
    segs: [{ clip: "e2_changed_byte", from: 0, to: 10.5, rate: 1.04 }],
    voice: [v("vo-06", 0.3, 9.07, "Change a single byte of the PDF and drop it in. The fingerprint no longer matches the record, so it turns red: not the original file.")] },
  { id: "revoke", dur: 12.8, kind: "clips", chip: "PUT adds version 2 · GET still reads version 1",
    segs: [{ clip: "f_revoke", from: 2.5, to: 16.4, rate: 1.75 }, { clip: "f2_revoked_public", from: 10, to: 17, rate: 1.45 }],
    voice: [v("vo-07", 0.3, 8.02, "A school can revoke a certificate. That adds a new version, and version one stays readable. Nothing is erased.")] },
  { id: "suspend", dur: 11.0, kind: "clips", chip: "Seeded demo data · before and after the suspension block",
    segs: [{ clip: "g2_suspension", from: 7.0, to: 13.0, rate: 1.2 }, { clip: "g2_suspension", from: 15.0, to: 22.5, rate: 1.3 }],
    voice: [v("vo-08", 0.3, 8.66, "A suspended school keeps its past: certificates recorded before the suspension stay valid, and anything recorded after is flagged.")] },
  { id: "excel", dur: 10.3, kind: "clips", chip: "Employer bulk check · Excel list",
    segs: [{ clip: "h2_excel", from: 1.0, to: 13.4, rate: 1.2 }],
    voice: [v("vo-09", 0.3, 6.84, "Employers can check a whole Excel list at once: two valid, three need a look, each with its reason.")] },
  { id: "honest", dur: 6.3, kind: "honest", nocap: true,
    voice: [v("vo-10", 0.3, 5.9, "In this demo, one wallet signs the chain writes, and the regulator role is us.")] },
  { id: "adoption", dur: 12.0, kind: "adoption",
    voice: [v("vo-11", 0.3, 11.42, "Schools and training providers issue. Graduates share. Employers check for free. Our first target is course providers in Kosovo, then school-held keys and mainnet.")] },
  { id: "end", dur: 4.8, kind: "end",
    voice: [v("vo-12", 0.4, 2.26, "Scan it, and try it yourself.")] },
];
export const FPS = 30;
export const TOTAL = Math.round(SCENES.reduce((a, s) => a + s.dur, 0) * FPS);
