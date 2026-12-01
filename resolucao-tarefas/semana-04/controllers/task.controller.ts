import { NextFunction, Request, Response } from "express";
import { NotFoundError } from "../errors/not-found-error";

const taksAll = [
  { name: "asd", id: 1 },
  { name: " qwe", id: 2 },
  { name: "asd", id: 3 },
  { name: "umj", id: 4 },
  { name: "rfc", id: 5 },
];

export function getTaskById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);

    const task = taksAll.find((task) => task.id === id);

    if (!task) {
      throw new NotFoundError("Tarefa não encontrada");
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export function getTaskByName(req: Request, res: Response, next: NextFunction) {
  try {
    const task = undefined;

    // Provoca um erro de programação
    const title = task.title;

    res.status(200).json({
      title,
    });
  } catch (error) {
    next(error);
  }
}
