export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly httpStatus: number = 400
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const Errors = {
  UNAUTHORIZED: new AppError("UNAUTHORIZED", "Authentication required", 401),
  FORBIDDEN: new AppError("FORBIDDEN", "Access denied", 403),
  NOT_FOUND: (resource: string) =>
    new AppError("NOT_FOUND", `${resource} not found`, 404),
  CONFLICT: (msg: string) => new AppError("CONFLICT", msg, 409),
  VALIDATION: (msg: string) => new AppError("VALIDATION_ERROR", msg, 422),
  RATE_LIMITED: new AppError("RATE_LIMITED", "Too many requests. Try again later.", 429),
  INTERNAL: new AppError("INTERNAL", "Something went wrong. Please try again.", 500),
} as const;

export function isAppError(err: unknown): err is AppError {
  return err instanceof AppError;
}
