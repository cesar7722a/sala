import { Router } from "express";
import healthRoutes from "../../semana-03/routes/routes.health.js";
import taskRouter from "./task.routes.js";
import lessonsRouter from "./lessons.router.js";
import coursesRouter from "./courses.router.js";
import enrollmentsRouter from "./enrollments.router.js";

const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/tasks", taskRouter);
apiRouter.use(lessonsRouter);
apiRouter.use("/courses", coursesRouter);
apiRouter.use("/enrollments", enrollmentsRouter);

export default apiRouter;
