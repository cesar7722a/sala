import type { NextFunction, Request, Response } from "express";
import type { CoursesService } from "../services/courses.service.js";
import { validation } from "../schemas/ultis/valdation-schemas.js";
import {
  courseByTitleSchema,
  courseParamsIdSchema,
  coursePublishedBodySchema,
  createCourseBodySchema,
  paginstionSchemas,
} from "../schemas/course.schema.js";
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.coursesService.listCourses();
      res.status(200).json({ success: true, result });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = validation(courseParamsIdSchema, req.params);

      if (!result.success) {
        return res.status(400).json({
          message: "Identificador inválido",
          errors: result.error.issues,
        });
      }

      const { id } = result.data;
      const course = await this.coursesService.getCourseById(id);
      return res.status(200).json({ success: true, data: course });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = validation(createCourseBodySchema, req.body);

      if (!result.success) {
        return res.status(400).json({
          message: "Identificador inválido",
          errors: result.error.issues,
        });
      }

      const newCourse = await this.coursesService.createCourse(result.data);

      return res.status(201).json({ success: true, data: newCourse });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = validation(courseParamsIdSchema, req.params);

      if (!result.success) {
        return res.status(400).json({
          message: "Identificador inválido",
          errors: result.error.issues,
        });
      }

      const { id } = result.data;
      await this.coursesService.deleteCourse(id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  published = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = validation(courseParamsIdSchema, req.params);
      const resultBody = validation(coursePublishedBodySchema, req.body);

      if (!result.success) {
        return res.status(400).json({
          message: "Identificador inválido",
          errors: result.error.issues,
        });
      }

      if (!resultBody.success) {
        return res.status(400).json({
          message: "Identificador inválido",
          errors: resultBody.error.issues,
        });
      }

      const { id } = result.data;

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
      const result = validation(paginstionSchemas, req.query);

      if (!result.success) {
        return resp.status(400).json({
          message: "Identificador inválido",
          errors: result.error.issues,
        });
      }

      const { page, limit } = result.data;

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
      const { search } = req.query;

      const result = validation(courseByTitleSchema, {
        title: search,
      });

      if (!result.success) {
        return resp.status(400).json({
          message: "Título inválido",
          errors: result.error.issues,
        });
      }

      const { title } = result.data;

      const course = await this.coursesService.findCourseByTitle(title);
      resp.status(200).json({ sucesso: true, course });
    } catch (error) {
      next(error);
    }
  };
}
