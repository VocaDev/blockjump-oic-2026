import { describe, expect, it } from "vitest";
import { readSchoolPublicKey } from "./school";
import { generateKeyPair, toB64 } from "@/lib/tar/sig";

describe("school-held key: the server accepts a P-256 public key and nothing else", async () => {
  const kp = await generateKeyPair();

  it("accepts exactly {publicKey: SPKI base64}", async () => {
    expect(await readSchoolPublicKey({ publicKey: kp.publicSpki })).toEqual({ publicKey: kp.publicSpki });
  });

  it("refuses a private key next to the public key, or instead of it", async () => {
    for (const extra of [{ privateKey: kp.privatePkcs8 }, { pkcs8: kp.privatePkcs8 }, { d: "abc" }, { jwk: {} }])
      expect(await readSchoolPublicKey({ publicKey: kp.publicSpki, ...extra })).toMatchObject({ error: "unexpected_field" });
    expect(await readSchoolPublicKey({ privateKey: kp.privatePkcs8 })).toMatchObject({ error: "unexpected_field" });
    // a PKCS8 private key sent AS the public key is not a P-256 SPKI and is refused
    expect(await readSchoolPublicKey({ publicKey: kp.privatePkcs8 })).toMatchObject({ error: "invalid_public_key" });
  });

  it("refuses a JWK with a private part, another curve, junk and non-objects", async () => {
    const ec = { name: "ECDSA", namedCurve: "P-384" } as const;
    const p384 = (await crypto.subtle.generateKey(ec, true, ["sign", "verify"])) as CryptoKeyPair;
    const jwk = await crypto.subtle.exportKey("jwk", (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]) as CryptoKeyPair).privateKey);
    expect(await readSchoolPublicKey({ publicKey: jwk })).toMatchObject({ error: "invalid_public_key" });
    expect(await readSchoolPublicKey({ publicKey: toB64(await crypto.subtle.exportKey("spki", p384.publicKey)) })).toMatchObject({ error: "invalid_public_key" });
    expect(await readSchoolPublicKey({ publicKey: "A".repeat(124) })).toMatchObject({ error: "invalid_public_key" });
    for (const b of [null, "x", [kp.publicSpki], {}]) expect(await readSchoolPublicKey(b)).toMatchObject({ error: "unexpected_field" });
  });
});
