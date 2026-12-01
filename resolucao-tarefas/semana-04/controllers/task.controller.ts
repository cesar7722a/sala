import { Request, Response } from "express";
import { NotFoundError } from "../errors/not-found-error";

const taksAll = [
  { name: "asd", id: 1 },
  { name: " qwe", id: 2 },
  { name: "asd", id: 3 },
  { name: "umj", id: 4 },
  { name: "rfc", id: 5 },
];

export function getTaskById(req: Request, res: Response) {
  const { id } = req.params;

  const task = taksAll.find((e) => e.id === Number(id));

  if (!task) {
    throw new NotFoundError("nao tem nenhuma tarefa");
  }

  res.status(200).json(task);
}
