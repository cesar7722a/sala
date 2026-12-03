import { Router } from "express";
import healthRoutes from "../../semana-03/routes/routes.health.js";
import taskRouter from "./task.routes.js";
import lessonsRouter from "./lessons.router.js";

const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/tasks", taskRouter);
apiRouter.use(lessonsRouter);

export default apiRouter;
