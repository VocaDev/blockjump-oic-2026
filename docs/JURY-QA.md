# Jury Q&A preparation

Ten likely questions with short answers. Each answer states what is built today and what is not.

### 1. A QR code can be copied onto a fake certificate. What stops that?

The QR only finds the record. A copied QR opens the genuine record, so the reader must also check the paper: drop the PDF on the page (its SHA-256 must equal the one in the record) or type the printed name (match or no match). A scan alone does not prove that the paper in your hand is the file the school issued.

### 2. Why a blockchain and not just a database?

A database owner can rewrite history without anyone noticing. Here every version of a record has its checksum on the chain: a correction or a revocation is a new version, the old one stays readable, and the block time shows when each was written. Anyone can check this against a public chain endpoint without trusting our server.

### 3. Do you put personal data on the chain?

No names, birth dates or grades. The record holds the programme, the issuer, dates, a salted hash of the holder's name and birth date, the SHA-256 of the PDF and the school's signature. The salt stays in our database. A test fails if a record carries a name, birth date or grade (`web/lib/tar/leaks.ts`). A hash cannot be removed from the chain, so a data protection assessment is still needed before real use.

### 4. What if Diplomark disappears or our server is hacked?

A holder of an evidence bundle (download on every `/v` page) can re-check it with `node scripts/verify-bundle.mjs FILE --rpc URL`, using only a public chain endpoint. A hacked server cannot alter a past version without the check failing. The limit today: in the pilot the platform holds the chain wallet and, by default, the school keys, so a compromised server could write new false records.

### 5. Who signs the certificates?

Each school has its own ECDSA P-256 key, published as a version of its issuer record, and the browser checks the signature. In the hosted demo the platform holds those keys (pilot mode). A school can switch to a key created in its own browser that cannot be exported; recovery for a lost device is not built.

### 6. Who decides that a school is accredited?

In this demo a "Verifier" role run by us. It is not an official authority. In production the source should be the Kosovo Accreditation Agency's published decisions; that import is not built. The status is judged at block time, so suspending a school does not invalidate certificates it issued before.

### 7. What happens if a certificate is wrong or must be withdrawn?

The school publishes a new version: "corrected" (amber, earlier version still readable) or "revoked" (red, with the reason). Nothing is deleted.

### 8. What does the Compellio Registry do here?

Every record is a Tokenised Asset Record written through its API (POST for a new record, PUT for a new version). We do not trust a successful HTTP response: after each write we read the version count and checksum back from the chain. Writes go one at a time.

### 9. What does it cost and how fast is it?

On Etherlink Shadownet, a test network: about 0.0376 XTZ for a new record and 0.0008 XTZ for a new version, and about 10 to 15 seconds to issue one certificate. Mainnet fees are not measured. Checking is free.

### 10. What is not ready for production?

One platform wallet signs every chain write, and the verifier accepts only that wallet's address, which is written into the code. There is no key management service, no external penetration test, no official accreditation feed, no Europass or W3C export, and the hosted demo runs on a free, sleeping server. These are the next steps, not features of this build.
