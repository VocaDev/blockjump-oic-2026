// ABI of the Compellio TAR contract (DCAPv2 = TAR + ITransferableTAR), copied from the
// Solidity source embedded in DCAP.Web v0.0.9 (Contracts/TARContract.cs).
// We only read: versions on the chain start at 0, Registry versions at 1.
export const tarAbi = [
  { type: "function", name: "totalVersions", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "getChecksum", stateMutability: "view", inputs: [{ name: "version_", type: "uint256" }], outputs: [{ type: "bytes32" }] },
  { type: "function", name: "hasVersion", stateMutability: "view", inputs: [{ name: "version_", type: "uint256" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "hasChecksum", stateMutability: "view", inputs: [{ name: "checksum_", type: "bytes32" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "owner", stateMutability: "view", inputs: [], outputs: [{ type: "address" }] },
  {
    type: "event",
    name: "Updated",
    inputs: [
      { name: "version", type: "uint256", indexed: true },
      { name: "checksum", type: "string", indexed: false },
    ],
  },
] as const;
