import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  getTaskByName,
} from "../controllers/task.controller";

const taskRouter = Router();

taskRouter.get("/", getTaskByName);
taskRouter.get("/:id", getTaskById);
taskRouter.post("/", createTask);
taskRouter.delete("/:id", deleteTask);

export default taskRouter;
