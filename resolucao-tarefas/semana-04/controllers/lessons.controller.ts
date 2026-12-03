import { NextFunction, Request, Response } from "express";
import { LessonService } from "../service/lesson.service.js";

export class LessonsController {
  constructor(private readonly lessonsService: LessonService) {}

  create = (req: Request<{ courseId: string }>, res: Response) => {
    try {
      const { title, durationMinutes } = req.body;
      const courseId: string = req.params.courseId;

      const newLesson = this.lessonsService.createLesson({
        title,
        courseId,
        durationMinutes,
      });
      res.status(201).json({ sucesso: true, newLesson });
    } catch (error) {
      return res.status(500).json({
        sucesso: false,
        error,
      });
    }
  };
}
