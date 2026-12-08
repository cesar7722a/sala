import { NextFunction, Request, Response } from "express";
import { CoursesService } from "../service/courses.service";

export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  createCourses = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const course = await this.coursesService.create(req.body);

      res.status(201).json({ sucesso: true, course });
    } catch (error) {
      next(error);
    }
  };

  findAllCourses = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const allCourses = await this.coursesService.allCourses();
      res.status(200).json(allCourses);
    } catch (error) {
      next(error);
    }
  };

  findCourseById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id } = req.params;

      const course = await this.coursesService.findCourseById(id);

      res.status(200).json({
        sucesso: true,
        course,
      });
    } catch (error) {
      next(error);
    }
  };

  findCoursesWithPagination = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { page, limit } = req.body;

      const coursesWithPaginatio =
        await this.coursesService.getCoursesWithPagination(
          Number(page),
          Number(limit),
        );

      res.status(200).json({
        sucesso: true,
        coursesWithPaginatio,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: courseId } = req.params;
      await this.coursesService.deleteCourses(courseId);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
