import { Router } from "express";
import { makeLessonsController } from "../repositories/factories/lessons.factory.js";

const controllerLesona = makeLessonsController();
const lessonsRouter = Router();

// Sub-recursos aninhados: /courses/:courseId/lessons
// lessonsRouter.get("/courses/:courseId/lessons", getLessonsByCourse);
// lessonsRouter.get("/courses/:courseId/lessons/:lessonId", getLessonById);

lessonsRouter.post("/lessons", controllerLesona.create);

export default lessonsRouter;
