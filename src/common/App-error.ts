export class AppError extends Error {
  constructor( statusCode: number, code: string, message: string, field?:string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
    this.code = code;
    this.field = field;
  }

  statusCode: number;
  code: string;
  field?: string

  static badRequest(message: string, field?: string) {
    return new AppError(400, "VALIDATION ERROR", message, field);
  }

  static notFound(what = "Resource") {
    return new AppError(404, "NOT_FOUND", `${what} not found`);
  }

  static conflict(message: string) {
    return new AppError(409, "CONFLICT", message);
  }

  static unauthorized(message = "Not signed in") {
    return new AppError(401, "UNAUTHORIZED", message);
  }

  static forbidden(message = "Not allowed") {
    return new AppError(403, "FORBIDDEN", message);
  }
}


