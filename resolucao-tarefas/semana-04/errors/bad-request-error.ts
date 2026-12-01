import { AppError } from "./api-error";

export class BadRquestErro extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}
