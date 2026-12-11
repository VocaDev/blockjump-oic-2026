// Owner: Arianit. Thrown by the API client for every non-2xx answer ({error:{code,message}}).
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
