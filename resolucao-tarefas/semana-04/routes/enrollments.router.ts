import { Router } from "express";
import { InMemoryEnrollmentsRepository } from "../repositories/in-memory/enrrollments.repository";
import { EnrollmentsService } from "../service/enrollments.service";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository";
import { EnrollmentsController } from "../controllers/enrollments.controller";

const InMemoryEnrollments = new InMemoryEnrollmentsRepository();
const InMemoryCourses = new InMemoryCoursesRepository();
const enrollmentsService = new EnrollmentsService(
  InMemoryEnrollments,
  InMemoryCourses,
);
const enrollmentsController = new EnrollmentsController(enrollmentsService);

const enrollmentsRouter = Router();

enrollmentsRouter.post("/", enrollmentsController.createEnrollments);

export default enrollmentsRouter;
