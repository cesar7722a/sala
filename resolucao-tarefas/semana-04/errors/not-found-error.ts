import { AppError } from "./api-error";

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}
