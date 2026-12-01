import { AppError } from "./api-error";

export class BadRequestError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}
