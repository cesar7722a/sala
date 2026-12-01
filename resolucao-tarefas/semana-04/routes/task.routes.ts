import { Router } from "express";
import { getTaskById } from "../controllers/task.controller";

const taskRouter = Router();

taskRouter.get("/:id", getTaskById);

export default taskRouter;
