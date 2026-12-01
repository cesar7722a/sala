import { Router } from "express";
import healthRoutes from "../../semana-03/routes/routes.health.js";
import taskRouter from "./task.routes.js";

const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/tasks", taskRouter);

export default apiRouter;
