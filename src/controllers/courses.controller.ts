import type { NextFunction, Request, Response } from "express";
import type { CoursesService } from "../services/courses.service.js";
import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";

export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  list = async (req: Request, res: Response) => {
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

    const result = await this.coursesService.listCourses({
      search,
      minPrice,
      maxPrice,
      page,
      limit,
    });

    return res.status(200).json({ success: true, ...result });
  };

  featured = async (_req: Request, res: Response) => {
    const data = await this.coursesService.getFeaturedCourses();
    return res.status(200).json({ success: true, data });
  };

  getById = async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const course = await this.coursesService.getCourseById(id);
    return res.status(200).json({ success: true, data: course });
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, price, instructorId } = req.body;

      if (!title || typeof price !== "number" || !instructorId) {
        throw new AppError(
          "Campos obrigatórios inválidos: 'title' (string), 'price' (number) e 'instructorId' (number) são necessários.",
          400,
        );
      }

      const newCourse = await this.coursesService.createCourse({
        title,
        price,
        instructorId,
      });

      return res.status(201).json({ success: true, data: newCourse });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await this.coursesService.deleteCourse(id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  published = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const { isPublished } = req.body;

      const course = await this.coursesService.publishedCourse(isPublished, id);

      res.status(200).json({ sucesso: true, course });
    } catch (error) {
      next(error);
    }
  };

  courseWithPaginated = async (
    req: Request,
    resp: Response,
    next: NextFunction,
  ) => {
    try {
      const { page, limit } = req.query;

      const skip = (Number(page) - 1) * Number(limit);

      const data = await this.coursesService.findCourseWithPagination(
        skip,
        Number(limit),
      );

      resp.status(200).json({ sucesso: true, data });
    } catch (error) {
      next(error);
    }
  };

  findCourseByTitle = async (
    req: Request,
    resp: Response,
    next: NextFunction,
  ) => {
    try {
      const search = String(req.query.search);

      const course = await this.coursesService.findCourseByTitle(search);
      resp.status(200).json({ sucesso: true, course });
    } catch (error) {
      next(error);
    }
  };
}
