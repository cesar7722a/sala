import { NotFoundError } from "../errors/not-found-error";

const taksAll = [
  { name: "asd", id: 1 },
  { name: " qwe", id: 2 },
  { name: "asd", id: 3 },
  { name: "umj", id: 4 },
  { name: "rfc", id: 5 },
];

export function getTaskById(id: number) {
  const task = taksAll.find((e) => e.id === id);

  if (!task) {
    throw new NotFoundError("nao tem nenhuma tarefa");
  }

  return task;
}
