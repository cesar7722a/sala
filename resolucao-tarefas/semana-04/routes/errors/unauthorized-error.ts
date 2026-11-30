import { AppError } from "./api-error";

export class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(message, 401);
  }
}
