// PLACEHOLDER owned by Arianit (A1).
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
