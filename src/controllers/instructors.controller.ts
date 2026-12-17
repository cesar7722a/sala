import { NextFunction, Request, Response } from "express";
import { InstructorService } from "../services/instructors.service.js";

export class InstructorController {
  constructor(private readonly instructorsService: InstructorService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;

      const instructor = await this.instructorsService.create(data);

      res.status(201).json({
        sucesso: true,
        message: " Instructor criado com sucesso",
        instructor,
      });
    } catch (error) {
      next(error);
    }
  };

  findAll = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const allInstructor = await this.instructorsService.findAll();

      res.status(200).json({ sucesso: true, allInstructor });
    } catch (error) {
      next(error);
    }
  };

  findById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);

      const instructor = await this.instructorsService.findById(id);

      res.status(200).json({ sucesso: true, instructor });
    } catch (error) {
      next(error);
    }
  };
}
