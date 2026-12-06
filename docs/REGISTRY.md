> **Update 6 Dec 2026** (independent check; details and sources in [RESEARCH-6-DEC.md](RESEARCH-6-DEC.md)). Changes to the notes below, which were written for v0.0.7:
>
> - **Latest is v0.0.9** (tags v0.0.8 and v0.0.9, both 1 Dec 2026, after the guide; default branch `master`) ✅.
> - **Port 6060, not 8080:** the repo's compose file publishes the API on 6060, the chain on 8545, the explorer on 5100. The README and the guide still say 8080 ✅.
> - **`PUT` can return 201 after a failed chain write:** the code swallows the error and still saves version N+1. `POST` fails loudly. After every write, read `totalVersions()` and `getChecksum()` from the chain and compare ⚠️ (checker read the code, not run).
> - **No timestamp in the API.** Time comes only from the block time of the chain's `Updated` event ✅.
> - **Checksum = SHA-256 of the raw JSON text as sent**, not JCS (the guide says JCS). Send canonical JSON ourselves ✅.
> - **Versions:** chain from 0, API from 1 ✅.
> - **`find`:** any value, case-sensitive substring of the raw text, every version returned; `CERT-1` matches `CERT-10`. Look up by id, keep our own index ⚠️.
> - **BCBCTI stack:** one compose starts BCBCTI (:8080), its own Registry (:6060), a local chain (:8545) and an explorer (:5100). Same ports as the page-1 stack, so stop one first. Needs `MaxConcurrentIngestions=1`. It anchors the object's URL plus its SHA-256, not only a pointer ⚠️.
> - **Shadownet is optional:** the guide gives it as an example for a few live tests; the local chain is enough to build ✅. RPC `https://node.shadownet.etherlink.com`, chain id 127823 ✅. Faucet once per 24 hours; get coins early ⚠️.
> - **The local chain's clock is ours to set** (Anvil lets the operator set block times and reset the chain), so local block times prove nothing to an outsider. Film the demo on Shadownet ⚠️.

# What we must use: the Compellio Registry

Source: [Getting Started guide v1.1, 12 Nov 2026](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf) (3 pages, read in full). Back to the [README](../README.md).

## The one technical rule

**Every PoC registers its records as TARs through the Compellio Registry API.** That is the only stated technical rule. A **TAR** is one record (one smart contract each). A **version** is a new saved copy; only the version's **checksum** (fingerprint) goes on the chain.

## The local Registry

- **No API key, no hosted sandbox.** The Registry runs on our laptop: Docker Desktop + `docker-compose.yml` from the [DCAP.Web README](https://github.com/compellio/DCAP.Web), then `docker compose up -d`. Images come from ghcr.io; on Windows use Git Bash.
- **Endpoints:**
  - API: `localhost:8080/api/v1/TAR`
  - Swagger: `localhost:8080/swagger`
  - Local chain: `:8545` (chain id 31337, pre-funded accounts)
  - Explorer repo: `compellio/dcap-asset-explorer`
- **Calls in the guide:**
  - `POST` create (201 → id, version, checksum, data)
  - `GET /<id>` latest version
  - `PUT /<id>` new version (old ones stay readable)
  - `GET /version/<id>:1` a given version
  - Find, selective disclosure and delete are **not** in the guide (check Swagger).
- **Caveats:**
  - One registration at a time (no parallel writes): queue writes.
  - Records should point to a profile via `@context` (README "Data initialization").
  - No data-privacy rule is stated, but keep personal data out of records anyway.

## How a record is anchored and verified

- One smart contract per record; the JSON stays off-chain; the contract holds each version's checksum.
- Record id = `urn:tar:eip155.<chain>:<contract>`.
- **Verify a record:** SHA-256 of the JCS (RFC 8785) canonical JSON, compared with `getChecksum(version)` on the contract.
- The contract has `getChecksum(v)`, `totalVersions()`, `hasChecksum()` and an `Updated` event ✅ (source). The event's block time gives "recorded no later than".
- A verifier page can read these straight from each record's contract, so it trusts neither us nor Compellio.

## Shadownet testnet (optional, best for the demo video)

- Etherlink Shadownet is a live testnet. Switch by changing three settings: `DCAP__PrivateKey`, `DCAP__BlockchainUrl`, `DCAP__BlockchainId` (127823). Free coins come from the faucet.
- Use a fresh wallet only. Keep the key in `.env`, never in the repo.
- Why film on it: on the local chain the block times come from our own laptop, so they prove nothing to an outsider.
- Not yet tested with DCAP.Web v0.0.7.

## BCBCTI (Challenge 3 add-on)

- The guide's dedicated C3 tool: a TAXII 2.1 server where each STIX threat object becomes a TAR.
- Separate Docker stack, same ports as the Registry stack (stop one first).
- No login. Optional as far as the guide says.

## Local code vs online docs: test on day 1

Read in the [source](https://github.com/compellio/DCAP.Web), tag v0.0.7 ✅. **Not run yet.** The online docs are at [docs.compellio.com/registry](https://docs.compellio.com/registry/).

| Feature | Online docs | Local code |
|---|---|---|
| Create, new version, read old version | yes | yes |
| Hidden fields (`sd`) | works | input ignored, record returned as is |
| `DELETE` | archives | answers 204, does nothing (empty method) |
| `find` | match by field path | ignores field names; any value, as a substring, in the whole JSON (v0.0.5+) |
| Login | API key | none |

- **Checksum:** the guide says SHA-256 of the JCS-normalised JSON; the code hashes .NET's `RootElement.ToString()` of the JSON as sent, which is not JCS. Sending JSON that is already JCS-canonical should make both hashes match.
- **Version numbers:** chain versions start at 0, Registry versions at 1 (Registry version 1 = chain 0).
- **Ways to work with these limits (to confirm on day 1):**
  - Hide fields in our own app: put salted fingerprints in the record, keep the values ourselves.
  - Search by unique tags, then filter in the app.
  - Avoid demoing `DELETE`; "revoked" = a new version.
  - One local wallet signs everything, so "who issued this" is enforced by our app unless each issuer has its own key. Say so in the report. A second Registry instance with its own key for an authority role is an idea to test.

**Day-1 test** to run on a live Registry: `find`, `sd`, `DELETE`, checksum, chain version numbers, the Shadownet switch, and a second instance with its own key.
