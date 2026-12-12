/** Registry or chain failure. Always maps to HTTP 502 in the API: a 201 alone is never success. */
export class RegistryError extends Error {
  readonly status = 502;
  constructor(
    readonly code: "registry_unreachable" | "registry_error" | "chain_unreachable" | "read_back_failed" | "chain_ahead_of_index",
    message: string,
  ) {
    super(message);
    this.name = "RegistryError";
  }
}
