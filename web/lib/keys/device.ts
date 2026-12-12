// A school-held signing key, browser only: ECDSA P-256 made with WebCrypto as NON-EXTRACTABLE, kept as a
// CryptoKey in this browser's IndexedDB. No code can read the private key out (not ours, not a script on the
// page); it can only sign here. Only the public key (SPKI) is sent to the server. No Node imports.
import type { SignRequest } from "@/lib/api/types";
import { ApiError } from "@/lib/api/errors";
import { signTar, toB64 } from "@/lib/tar/sig";

const DB = "ura-school-keys";
const STORE = "keys";
type Entry = { id: string; issuerId: string; publicKey: string; privateKey: CryptoKey; createdAt: string };

const idOf = (issuerId: string, publicKey: string) => `${issuerId}|${publicKey}`;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no IndexedDB in this browser"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const r = run(db.transaction(STORE, mode).objectStore(STORE));
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  } finally {
    db.close();
  }
}

/** Makes the key and stores it on this device BEFORE anything is sent; returns only the public key to publish. */
export async function createDeviceKey(issuerId: string): Promise<string> {
  const kp = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"])) as CryptoKeyPair;
  if (kp.privateKey.extractable) throw new Error("the browser made an extractable key"); // never expected; never store one
  const publicKey = toB64(await crypto.subtle.exportKey("spki", kp.publicKey));
  const entry: Entry = { id: idOf(issuerId, publicKey), issuerId, publicKey, privateKey: kp.privateKey, createdAt: new Date().toISOString() };
  await tx("readwrite", (s) => s.put(entry));
  return publicKey;
}

/** Is this public key's private half on this device? */
export async function hasDeviceKey(issuerId: string, publicKey: string): Promise<boolean> {
  try {
    return !!(await tx<Entry | undefined>("readonly", (s) => s.get(idOf(issuerId, publicKey))));
  } catch {
    return false;
  }
}

/** Signs a SignRequest with the key on this device; returns issuerSig. Missing key = a clear error, nothing sent. */
export async function signOnDevice(req: SignRequest): Promise<string> {
  const entry = await tx<Entry | undefined>("readonly", (s) => s.get(idOf(req.issuerId, req.publicKey))).catch(() => undefined);
  if (!entry) throw new ApiError(409, "key_not_on_device", "This school's key is on another device.");
  const signed = await signTar(req.payload, entry.privateKey, req.keyVersion);
  return signed.issuerSig;
}
