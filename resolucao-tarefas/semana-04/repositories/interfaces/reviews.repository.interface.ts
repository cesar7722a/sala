import { CreateReviewDTO, Review } from "../../types/reviews.types";

export interface IReviewsRepository {
  findByCourse(courseId: string): Promise<Review[]>;
  findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<Review | undefined>;
  create(data: CreateReviewDTO): Promise<Review>;
}
