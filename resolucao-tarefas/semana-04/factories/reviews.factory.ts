import { ReviewsController } from "../controllers/reviews.controller";
import { FileStorageCoursesRepository } from "../file/courses.file.repository";
import { FileStorageReviewsRepository } from "../file/reviews.file.repository";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository";
import { InMemoryReviewsRepository } from "../repositories/in-memory/reviews.repository";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface";
import { IReviewsRepository } from "../repositories/interfaces/reviews.repository.interface";
import { ReviewsService } from "../service/reviews.service";

export function madeReviewsController(): ReviewsController {
  const storageType = process.env.STORAGE_TYPE ?? "memory";

  if (storageType !== "memory" && storageType !== "file") {
    throw new Error(
      `STORAGE_TYPE inválido: '${storageType}'. Usa 'memory' ou 'file'.`,
    );
  }

  const reviewsRepository: IReviewsRepository =
    storageType === "file"
      ? new FileStorageReviewsRepository()
      : new InMemoryReviewsRepository();

  const coursesRepository: ICourseRepository =
    storageType === "file"
      ? new FileStorageCoursesRepository()
      : new InMemoryCoursesRepository();

  const reviewsSErvice = new ReviewsService(
    reviewsRepository,
    coursesRepository,
  );

  return new ReviewsController(reviewsSErvice);
}
