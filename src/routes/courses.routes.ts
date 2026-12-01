import { Router } from "express";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository.js";
import { CoursesService } from "../services/courses.service.js";
import { CoursesController } from "../controllers/courses.controller.js";
import { adminGuard } from "../middlewares/adminGuard.js";

const coursesRepository = new InMemoryCoursesRepository();
const coursesService = new CoursesService(coursesRepository);
const coursesController = new CoursesController(coursesService);

const coursesRouter = Router();

coursesRouter.get("/featured", coursesController.featured);
coursesRouter.get("/", coursesController.list);
coursesRouter.get("/:id", coursesController.getById);
coursesRouter.post("/", coursesController.create);
coursesRouter.delete("/:id", adminGuard, coursesController.delete);

export default coursesRouter;
