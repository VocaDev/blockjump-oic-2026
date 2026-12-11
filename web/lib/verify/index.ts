// T2 (Tringa): the verify module. Used by /v/[code] in the browser and (A8) by the bulk check on the server.
export * from "./types";
export { decideVerdict, noteText } from "./decide";
export { gatherFacts, verifyCertificate, ChainUnreachable, type VerifyOptions } from "./verify";
export { sha256Hex } from "./hash";
export { normCode, looksLikeCode } from "./code";
export { rpcReader, browserChain, mockChainFromRecord } from "./chain";
