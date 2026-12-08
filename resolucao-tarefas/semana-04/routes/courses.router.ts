import { makeCoursesController } from "../factories/courses.factory";
import { Router } from "express";
const coursesController = makeCoursesController();
const coursesRouter = Router();

coursesRouter.get("/", coursesController.findAllCourses);
coursesRouter.get("/pagination", coursesController.findCoursesWithPagination);
coursesRouter.get("/:id", coursesController.findCourseById);

coursesRouter.post("/", coursesController.createCourses);
coursesRouter.delete("/:id", coursesController.delete);

export default coursesRouter;
