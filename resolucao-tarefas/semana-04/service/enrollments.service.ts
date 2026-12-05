import { NotFoundError } from "../errors/not-found-error";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface";
import { IEnrollmentsRepository } from "../repositories/interfaces/enrollments.repository.interface";
import { CreateEnrollmentDTO, Enrollment } from "../types/enrollments.types";

export class EnrollmentsService {
  constructor(
    private readonly enrollmentsRepository: IEnrollmentsRepository,
    private readonly coursesRespository: ICourseRepository,
  ) {}

  async createEnrollments(data: CreateEnrollmentDTO): Promise<Enrollment> {
    const findCourse = await this.coursesRespository.findCourseById(
      data.courseId,
    );

    if (!findCourse) {
      throw new NotFoundError("Curso nao encontrado");
    }

    return await this.enrollmentsRepository.createStudentsInCourses(data);
  }
}
