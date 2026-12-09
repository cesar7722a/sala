import { Router } from "express";
import { madeReviewsController } from "../factories/reviews.factory";

const reviewsController = madeReviewsController();
const reviewsRouter = Router();

reviewsRouter.get(
  "/courses/:courseId/reviews",
  reviewsController.findByCourses,
);
reviewsRouter.post("/courses/:courseId/reviews", reviewsController.create);

export default reviewsRouter;
