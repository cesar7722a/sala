import { NextFunction, Request, Response } from "express";
import { LessonService } from "../service/lesson.service.js";

export class LessonsController {
  constructor(private readonly lessonsService: LessonService) {}

  create = async (
    req: Request<{ courseId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { title, durationMinutes } = req.body;
      const courseId = req.params.courseId;

      const newLesson = await this.lessonsService.createLesson({
        title,
        courseId,
        durationMinutes,
      });

      res.status(201).json({ sucesso: true, newLesson });
    } catch (error) {
      next(error);
    }
  };
}
