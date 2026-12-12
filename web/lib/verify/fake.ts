// "Try to fake it": a demonstration that runs ONLY in the browser. It takes the bytes that matched the chain,
// changes one visible thing in memory, hashes them again and compares with the same on-chain value.
// Pure and read-only: it never touches the verdict, the record or the network.
import { sha256Hex } from "./hash";

export type FakeChange =
  | { kind: "field"; field: string; from: string; to: string }
  | { kind: "text"; from: string; to: string }
  | { kind: "byte"; index: number };

export type FakeSide = { sha256: string; expected: string; matches: boolean };
export type FakeOutcome = { change: FakeChange; original: FakeSide; edited: FakeSide };

const enc = new TextEncoder();

/** One letter or digit of `s` becomes a different one (the last one found). Digits go up, so a "grade" gets better. */
export function changeOne(s: string): string {
  const chars = [...s];
  for (let i = chars.length - 1; i >= 0; i--) {
    const c = chars[i];
    if (/\p{Nd}/u.test(c)) { chars[i] = String((Number(c) + 1) % 10); return chars.join(""); }
    if (/\p{L}/u.test(c)) { chars[i] = c.toLowerCase() === "x" ? (c === "X" ? "Y" : "y") : c === c.toLowerCase() ? "x" : "X"; return chars.join(""); }
  }
  return `${s}x`;
}

function editNumberLike(v: string): string | null {
  return /^\d+([.,]\d+)?$/.test(v) ? (Number(v.replace(",", ".")) < 10 ? "10" : "9") : null;
}

const FIELDS = ["grade", "programme"] as const;

/** Changes one visible field of the registered record text. Falls back to one appended character. */
export function editRecordText(raw: string): { text: string; change: FakeChange } {
  for (const field of FIELDS) {
    const m = new RegExp(`("${field}"\\s*:\\s*")((?:[^"\\\\]|\\\\.)+)(")`).exec(raw);
    if (!m) continue;
    const to = editNumberLike(m[2]) ?? changeOne(m[2]);
    if (to === m[2]) continue;
    return { text: raw.slice(0, m.index) + m[1] + to + m[3] + raw.slice(m.index + m[0].length), change: { kind: "field", field, from: m[2], to } };
  }
  return { text: `${raw} `, change: { kind: "text", from: "", to: "␠" } };
}

/** Changes one visible word in the file if its text is readable in the bytes, else flips one byte. */
export function editFileBytes(bytes: Uint8Array, programme?: string): { bytes: Uint8Array; change: FakeChange } {
  if (programme) {
    const hay = new TextDecoder("latin1").decode(bytes);
    const at = hay.indexOf(programme);
    if (at >= 0) {
      const to = changeOne(programme);
      const out = bytes.slice();
      for (let i = 0; i < programme.length; i++) out[at + i] = to.charCodeAt(i) & 0xff;
      return { bytes: out, change: { kind: "field", field: "programme", from: programme, to } };
    }
  }
  const out = bytes.slice();
  const index = Math.floor(out.length / 2);
  out[index] ^= 0x01;
  return { bytes: out, change: { kind: "byte", index } };
}

async function side(bytes: Uint8Array, expected: string): Promise<FakeSide> {
  const sha256 = await sha256Hex(bytes);
  return { sha256, expected, matches: sha256 === expected.replace(/^0x/i, "").toLowerCase() };
}

/** Record mode: `raw` = the latest registered version text, `expected` = its on-chain checksum. */
export async function fakeRecord(raw: string, expected: string): Promise<FakeOutcome> {
  const { text, change } = editRecordText(raw);
  return { change, original: await side(enc.encode(raw), expected), edited: await side(enc.encode(text), expected) };
}

/** File mode: `bytes` = the dropped PDF, `expected` = the pdfSha256 the chain-checked record holds for it. */
export async function fakeFile(bytes: Uint8Array, expected: string, programme?: string): Promise<FakeOutcome> {
  const e = editFileBytes(bytes, programme);
  return { change: e.change, original: await side(bytes, expected), edited: await side(e.bytes, expected) };
}

