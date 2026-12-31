import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { Prisma } from "../generated/prisma/client.js";
import { ValidationError } from "../errors/ValidationError.js";

/**
 * Middleware Global de Tratamento de Erros
 * Obrigatório ter exactamente 4 argumentos: (err, req, res, next)
 */
export default function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ValidationError) {
    res.status(400).json({
      message: err.message,
      errors: err.errors,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: "error",
      message: err.message,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({
        status: "error",
        message: "Já existe um registo com esses dados.",
      });
      return;
    }

    if (err.code === "P2025") {
      res.status(404).json({
        status: "error",
        message: "Recurso não encontrado.",
      });
      return;
    }
  }

  const errorMessage = err instanceof Error ? err.message : "Erro desconhecido";
  const errorStack = err instanceof Error ? err.stack : undefined;

  console.error("[Erro Inesperado 500]:", {
    method: req.method,
    url: req.originalUrl,
    message: errorMessage,
    stack: errorStack,
  });

  res.status(500).json({
    status: "error",
    message: "Internal Server Error",
  });
}
