import { NextFunction, Request, Response } from "express";
import { EnrollmentsService } from "../service/enrollments.service";
import { CreateEnrollmentDTO } from "../types/enrollments.types";

export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  createEnrollments = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data: CreateEnrollmentDTO = req.body;

      const enrollments = await this.enrollmentsService.createEnrollments(data);

      res.status(200).json({
        sucesso: true,
        enrollments,
      });
    } catch (error) {
      next(error);
    }
  };
}
