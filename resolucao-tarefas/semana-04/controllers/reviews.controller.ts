import { NextFunction, Request, Response } from "express";
import { ReviewsService } from "../service/reviews.service";
import { CreateReviewDTO } from "../types/reviews.types";

export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: CreateReviewDTO = req.body;

      const review = await this.reviewsService.create(data);

      res.status(201).json({ sucesso: true, review });
    } catch (error) {
      next(error);
    }
  };
}
