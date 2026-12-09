import { BadRequestError } from "../errors/bad-request-error";
import { ConflictError } from "../errors/conflict-error";
import { NotFoundError } from "../errors/not-found-error";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface";
import { IReviewsRepository } from "../repositories/interfaces/reviews.repository.interface";
import { CreateReviewDTO } from "../types/reviews.types";

export class ReviewsService {
  constructor(
    private readonly reviewRepository: IReviewsRepository,
    private readonly coursesRepository: ICourseRepository,
  ) {}

  async create(data: CreateReviewDTO) {
    if (data.rating < 1 || data.rating > 5)
      throw new BadRequestError("o rating deve ser mair que 1 e menor que 5");

    const exiteCourse = await this.coursesRepository.findCourseById(
      data.courseId,
    );

    if (!exiteCourse) throw new NotFoundError("nao exite um curso com esse ID");

    const studentIncoursesReview =
      await this.reviewRepository.findByStudentAndCourse(
        data.studentId,
        data.courseId,
      );

    if (studentIncoursesReview)
      throw new ConflictError("ja exite a avalicao deste estudante");

    return await this.reviewRepository.create(data);
  }

  async findAllReviewsInCourses(coursesId: string) {
    return await this.reviewRepository.findByCourse(coursesId);
  }
}
