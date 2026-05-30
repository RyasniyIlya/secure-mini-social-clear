export class HttpError extends Error {
  status: number;
  issues?: unknown;

  constructor(status: number, message: string, issues?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.issues = issues;
  }
}
