import { Router } from "express";
import { InMemoryStudentRespository } from "../repositories/in-memory/students.repository";
import { StudentsService } from "../service/students.service";
import { StudentsController } from "../controllers/students.controller";

const InMemoryStudentsrRepository = new InMemoryStudentRespository();
const studentsService = new StudentsService(InMemoryStudentsrRepository);
const studentsController = new StudentsController(studentsService);

const studentsRouter = Router();

studentsRouter.get("/", studentsController.findAllStudents);
studentsRouter.get("/:id", studentsController.findStudentById);
studentsRouter.post("/", studentsController.createStudents);

export default studentsRouter;
