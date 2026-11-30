import { AppError } from "./AppError.js";

export default class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(message, 401);
  }
}
