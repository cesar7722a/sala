import { NextFunction, Request, Response } from "express";
import { ReviewsService } from "../service/reviews.service";

export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.courseId);
      const { studentId, rating, comment } = req.body;
      const review = await this.reviewsService.create({
        courseId,
        studentId,
        rating,
        comment,
      });

      res.status(201).json({ sucesso: true, review });
    } catch (error) {
      next(error);
    }
  };

  findByCourses = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.courseId);

      const allReviews =
        await this.reviewsService.findAllReviewsInCourses(courseId);

      res.status(200).json({ sucesso: true, allReviews });
    } catch (error) {
      next(error);
    }
  };
}
