import { Router } from "express";
import { makeInstructorsControllers } from "../repositories/factories/instructor.factory.js";

const InstructorControllers = makeInstructorsControllers();
const instructorRouter = Router();

instructorRouter.get("/", InstructorControllers.findAll);
instructorRouter.get("/:id", InstructorControllers.findById);

instructorRouter.post("/", InstructorControllers.create);

export default instructorRouter;
