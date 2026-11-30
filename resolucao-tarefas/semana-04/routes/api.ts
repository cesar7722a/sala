import { Router } from "express";
import healthRoutes from "../../semana-03/routes/routes.health.js";

const apiRouter = Router();

apiRouter.use("/health", healthRoutes);

export default apiRouter;
