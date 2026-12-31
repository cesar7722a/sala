import type { Request, Response, NextFunction } from "express";

import { z } from "zod";

import {
  ValidationError,
  type ValidationErrorMap,
} from "../errors/ValidationError.js";

export type ValidationSchemas = {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
};

type ValidationSource = "body" | "query" | "params";

const sources: ValidationSource[] = ["body", "query", "params"];

export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: ValidationErrorMap = {};

    const validated: Record<string, unknown> = {};

    for (const source of sources) {
      const schema = schemas[source];

      if (!schema) {
        continue;
      }

      const result = schema.safeParse(req[source]);

      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path.map(String).join(".");

          const path = field ? `${source}.${field}` : source;

          errors[path] ??= [];

          errors[path].push(issue.message);
        }

        continue;
      }

      validated[source] = result.data;
    }

    if (Object.keys(errors).length > 0) {
      return next(new ValidationError(errors));
    }

    res.locals.validated = validated;

    return next();
  };
}

type ValidatedData<S extends ValidationSchemas> = {
  [K in keyof S]: S[K] extends z.ZodType ? z.output<S[K]> : never;
};

export function getValidated<S extends ValidationSchemas>(
  res: Response,
  _schemas: S,
): ValidatedData<S> {
  if (!res.locals.validated) {
    throw new Error("O middleware de validação não foi executado.");
  }

  return res.locals.validated as ValidatedData<S>;
}
