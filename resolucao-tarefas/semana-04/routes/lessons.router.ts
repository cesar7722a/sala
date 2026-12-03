import { Router } from "express";
import { InMemoryLessonRepository } from "../repositories/in-memory/lesson.repository";
import { LessonService } from "../service/lesson.service";
import { LessonsController } from "../controllers/lessons.controller";

const LessonsRepository = new InMemoryLessonRepository();
const LessonsService = new LessonService(LessonsRepository);
const lessonsController = new LessonsController(LessonsService);

const lessonsRouter = Router();

lessonsRouter.post("/courses/:courseId/lessons", lessonsController.create);

export default lessonsRouter;
