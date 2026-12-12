// Error text that is safe to show a user: first line only (viem puts the URL, request body and
// contract address on the following lines), URLs and addresses blanked. The full error stays in the server log.
export function safeMessage(e: unknown, fallback = "The chain did not answer"): string {
  const s = e instanceof Error ? e.message : String(e);
  const first = s.split("\n")[0].replace(/https?:\/\/\S+/gi, "[server]").replace(/0x[0-9a-fA-F]{40,}/g, "[address]").trim().slice(0, 160);
  return first || fallback;
}
