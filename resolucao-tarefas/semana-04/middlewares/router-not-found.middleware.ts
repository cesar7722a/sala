import { NextFunction, Request, Response } from "express";
import { NotFoundError } from "../errors/not-found-error";

export function NotFoundMiddleware(
  _req: Request,
  _res: Response,
  next: NextFunction,
) {
  next(new NotFoundError("Recurso não encontrado"));
}
