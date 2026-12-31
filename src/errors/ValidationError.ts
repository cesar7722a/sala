// src/errors/ValidationError.ts

import { AppError } from "./AppError.js";

export type ValidationErrorMap = Record<string, string[]>;

export class ValidationError extends AppError {
  constructor(public readonly errors: ValidationErrorMap) {
    super("Dados de validação inválidos.", 400);
  }
}
