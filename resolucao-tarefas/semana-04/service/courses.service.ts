import { NotFoundError } from "../errors/not-found-error";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface";
import { Courses } from "../types/courses.types";
import { PaginatedResult } from "../types/paginated.types";

export class CoursesService {
  constructor(private readonly coursesRepository: ICourseRepository) {}

  async allCourses() {
    return await this.coursesRepository.findAll();
  }

  async getCoursesWithPagination(
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Courses>> {
    return await this.getCoursesWithPagination(page, limit);
  }

  async findCourseById(id: string): Promise<Courses | undefined> {
    const oneCourse = await this.coursesRepository.findCourseById(id);

    if (!oneCourse) {
      throw new NotFoundError("Course not find");
    }

    return oneCourse;
  }
}
