import { Router } from "express";
import { madeReviewsController } from "../factories/reviews.factory";

const reviewsController = madeReviewsController();
const reviewsRouter = Router();

reviewsRouter.post("/courses/:courseId/reviews", reviewsController.create);

export default reviewsRouter;
