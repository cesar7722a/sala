import type { Request, Response } from "express";
import type { CoursesService } from "../services/courses.service.js";
import { AppError } from "../errors/AppError.js";

export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  list = (req: Request, res: Response) => {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const minPrice = req.query.minPrice
      ? Number(req.query.minPrice)
      : undefined;
    const maxPrice = req.query.maxPrice
      ? Number(req.query.maxPrice)
      : undefined;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    const result = this.coursesService.listCourses({
      search,
      minPrice,
      maxPrice,
      page,
      limit,
    });

    return res.status(200).json({ success: true, ...result });
  };

  featured = (_req: Request, res: Response) => {
    const data = this.coursesService.getFeaturedCourses();
    return res.status(200).json({ success: true, data });
  };

  getById = (req: Request, res: Response) => {
    const id = String(req.params.id);
    const course = this.coursesService.getCourseById(id);
    return res.status(200).json({ success: true, data: course });
  };

  create = (req: Request, res: Response) => {
    const { title, price, instructorId } = req.body;

    if (!title || typeof price !== "number" || !instructorId) {
      throw new AppError(
        "Campos obrigatórios inválidos: 'title' (string), 'price' (number) e 'instructorId' (number) são necessários.",
        400,
      );
    }

    const newCourse = this.coursesService.createCourse({
      title,
      price,
      instructorId,
    });

    return res.status(201).json({ success: true, data: newCourse });
  };

  delete = (req: Request, res: Response) => {
    const id = String(req.params.id);
    this.coursesService.deleteCourse(id);
    return res.status(204).send();
  };
}
