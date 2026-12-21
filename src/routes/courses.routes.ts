import { Router } from "express";
import { adminGuard } from "../middlewares/adminGuard.js";
import { makeCoursesController } from "../repositories/factories/courses.factory.js";

const coursesController = makeCoursesController();
const coursesRouter = Router();

coursesRouter.get("/featured", coursesController.featured);
coursesRouter.get("/title", coursesController.findCourseByTitle);
coursesRouter.get("/pagination", coursesController.courseWithPaginated);
coursesRouter.get("/", coursesController.list);
coursesRouter.get("/:id", coursesController.getById);
coursesRouter.post("/", coursesController.create);
coursesRouter.delete("/:id", adminGuard, coursesController.delete);
coursesRouter.patch("/:id", coursesController.published);

export default coursesRouter;
