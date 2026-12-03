import { NextFunction, Request, Response } from "express";
import { NotFoundError } from "../errors/not-found-error";
import { ConflictError } from "../errors/conflict-error";
import { UnauthorizedError } from "../errors/unauthorized-error";
import { ForbiddenError } from "../errors/forbiddent-error";
import { BadRequestError } from "../errors/bad-request-error";

const taksAll = [
  { name: "asd", id: 1 },
  { name: " qwe", id: 2 },
  { name: "asd", id: 3 },
  { name: "umj", id: 4 },
  { name: "rfc", id: 5 },
];
let idAll = 6;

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

export function getTaskByName(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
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

export function createTask(req: Request, res: Response, next: NextFunction) {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || name.trim() === "") {
      throw new BadRequestError("campos em falta para criar um curso");
    }

    const taskByName = taksAll.find(
      (e) => e.name.toLowerCase() === name.toLowerCase(),
    );

    if (taskByName) {
      throw new ConflictError("ja existe uma task com esse nome");
    }

    taksAll.push({ name: name, id: idAll++ });

    res.status(201).json(taksAll);
  } catch (error) {
    next(error);
  }
}

export function deleteTask(req: Request, res: Response, next: NextFunction) {
  try {
    const adminKey = req.headers["x-admin-key"];
    const id = Number(req.params.id);

    if (!adminKey || adminKey !== "123") {
      throw new ForbiddenError("Não tens permissão para aceder a este recurso");
    }

    const newTask = taksAll.filter((e) => e.id === id);

    if (!newTask) {
      throw new NotFoundError("Task n\ao encontrada!!");
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
