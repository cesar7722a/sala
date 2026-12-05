import { NextFunction, Request, Response } from "express";
import { StudentsService } from "../service/students.service";
import { StudentDTO } from "../types/students.types";

export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  createStudents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: StudentDTO = req.body;

      const student = await this.studentsService.createStudent(data);

      res.status(200).json({ sucesso: true, student });
    } catch (error) {
      next(error);
    }
  };

  findAllStudents = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const allStudents = await this.studentsService.findAllStudents();

      res.status(200).json({ sucesso: true, allStudents });
    } catch (error) {
      next(error);
    }
  };

  findStudentById = async (
    req: Request<{ studentId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const studentId = req.params.studentId;
      const student = await this.studentsService.findStudentById(studentId);

      res.status(200).json({ sucesso: true, student });
    } catch (error) {
      next(error);
    }
  };
}
