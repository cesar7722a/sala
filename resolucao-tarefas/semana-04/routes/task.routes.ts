import { Router } from "express";
import { getTaskById, getTaskByName } from "../controllers/task.controller";

const taskRouter = Router();

taskRouter.get("/", getTaskByName);
taskRouter.get("/:id", getTaskById);

export default taskRouter;
