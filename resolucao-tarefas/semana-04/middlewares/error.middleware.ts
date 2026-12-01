import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/api-error";

export default function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ status: "error", message: err.message });
    return;
  }

  const errorMessage = err instanceof Error ? err.message : "Erro Desconhecido";
  const errorStack = err instanceof Error ? err.stack : undefined;

  console.error({
    metodo: req.method,
    url: req.url,
    message: errorMessage,
    stack: errorStack,
  });

  res.status(500).json({
    status: "error",
    message: "Internal Server Error",
  });
}
