import { AppError } from "./api-error";

export class ForbiddenError extends AppError {
  constructor(messsage: string) {
    super(messsage, 403);
  }
}
