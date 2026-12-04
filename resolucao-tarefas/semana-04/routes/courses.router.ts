import { Router } from "express";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository";
import { CoursesService } from "../service/courses.service";
import { CoursesController } from "../controllers/courses.controller";
import { InMemoryLessonRepository } from "../repositories/in-memory/lesson.repository";

const coursesRepository = new InMemoryCoursesRepository();
const lessonsRepository = new InMemoryLessonRepository();
const coursesService = new CoursesService(coursesRepository, lessonsRepository);
const coursesController = new CoursesController(coursesService);

const coursesRouter = Router();

coursesRouter.get("/", coursesController.findAllCourses);
coursesRouter.get("/:id", coursesController.findCourseById);
coursesRouter.get("/pagination", coursesController.findCoursesWithPagination);
coursesRouter.delete("/:id", coursesController.delete);

export default coursesRouter;
