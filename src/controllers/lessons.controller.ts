import { NextFunction, Request, Response } from "express";
import { LessonsService } from "../services/lessons.service.js";

export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;

      const lesson = await this.lessonsService.create(data);

      res.status(200).json({ sucesso: true, lesson });
    } catch (error) {
      next(error);
    }
  };
}
