import { Router } from "express";
import { InMemoryLessonRepository } from "../repositories/in-memory/lesson.repository";
import { LessonService } from "../service/lesson.service";
import { LessonsController } from "../controllers/lessons.controller";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository";

const LessonsRepository = new InMemoryLessonRepository();
const CourseRepository = new InMemoryCoursesRepository();
const LessonsService = new LessonService(LessonsRepository, CourseRepository);
const lessonsController = new LessonsController(LessonsService);

const lessonsRouter = Router();

lessonsRouter.post("/courses/:courseId/lessons", lessonsController.create);

export default lessonsRouter;
