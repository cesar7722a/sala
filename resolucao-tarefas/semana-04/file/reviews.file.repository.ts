import { IReviewsRepository } from "../repositories/interfaces/reviews.repository.interface";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { CreateReviewDTO, Review } from "../types/reviews.types";

export class FileStorageReviewsRepository implements IReviewsRepository {
  private readonly filePath: string;

  constructor(fileName = "reviews.json") {
    const dataDir = path.resolve(process.cwd(), "data-tarefas");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, fileName);

    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), "utf-8");
    }
  }

  private readFromFile(): Review[] {
    const raw = fs.readFileSync(this.filePath, "utf-8");
    const parsed = JSON.parse(raw) as Review[];
    return parsed.map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt),
    }));
  }

  private writeToFile(Reviews: Review[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(Reviews, null, 2), "utf-8");
  }

  async create(data: CreateReviewDTO): Promise<Review> {
    const getReview = this.readFromFile();

    const review: Review = {
      id: crypto.randomUUID(),
      courseId: data.courseId,
      studentId: data.studentId,
      rating: data.rating,
      comment: data.comment,
      createdAt: new Date(),
    };

    getReview.push(review);
    this.writeToFile(getReview);
    return review;
  }

  async findByCourse(courseId: string): Promise<Review[]> {
    const getReview = this.readFromFile();
    return getReview.filter((review) => review.courseId === courseId);
  }

  async findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<Review | undefined> {
    const getReview = this.readFromFile();

    return getReview.find(
      (review) =>
        review.courseId === courseId && review.studentId === studentId,
    );
  }
}
