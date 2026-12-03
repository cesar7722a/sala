import { Router } from "express";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository";
import { CoursesService } from "../service/courses.service";
import { CoursesController } from "../controllers/courses.controller";

const coursesRepository = new InMemoryCoursesRepository();
const coursesService = new CoursesService(coursesRepository);
const coursesController = new CoursesController(coursesService);

const coursesRouter = Router();

coursesRouter.get("/", coursesController.findAllCourses);
coursesRouter.get("/:id", coursesController.findCourseById);
coursesRouter.get("/pagination", coursesController.findCoursesWithPagination);

export default coursesRouter;
