import { Courses } from "../../types/courses.types";
import { PaginatedResult } from "../../types/paginated.types";
import { ICourseRepository } from "../interfaces/courses.repository.interface";

export class InMemoryCoursesRepository implements ICourseRepository {
  private courses: Courses[] = [];

  async findCoursesWithPagination(
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Courses>> {
    const startIndex = (page - 1) * limit;

    const data = this.courses.slice(startIndex, startIndex + limit);

    return {
      page: page,
      limit: limit,
      totalItems: this.courses.length,
      totalPages: Math.ceil(this.courses.length / limit),
      data,
    };
  }
  findCourseById(courseId: string): Courses | undefined {
    return this.courses.find((e) => e.id === courseId);
  }
}
