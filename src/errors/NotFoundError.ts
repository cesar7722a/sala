import { AppError } from "./AppError.js";

export default class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}
