import { CreateReviewDTO, Review } from "../../types/reviews.types";
import { IReviewsRepository } from "../interfaces/reviews.repository.interface";

export class InMemoryReviewsRepository implements IReviewsRepository {
  private reviews: Review[] = [];

  async create(data: CreateReviewDTO): Promise<Review> {
    const review: Review = {
      id: crypto.randomUUID(),
      courseId: data.courseId,
      studentId: data.studentId,
      rating: data.rating,
      comment: data.comment,
      createdAt: new Date(),
    };

    this.reviews.push(review);

    return review;
  }

  async findByCourse(courseId: string): Promise<Review[]> {
    return this.reviews.filter((review) => review.courseId === courseId);
  }

  async findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<Review | undefined> {
    return this.reviews.find(
      (review) =>
        review.courseId === courseId && review.studentId === studentId,
    );
  }
}
