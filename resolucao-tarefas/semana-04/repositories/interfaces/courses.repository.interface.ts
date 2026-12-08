import { CourseDTO, Courses } from "../../types/courses.types";
import { PaginatedResult } from "../../types/paginated.types";

export interface ICourseRepository {
  create(data: CourseDTO): Promise<Courses>;

  findCoursesWithPagination(
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Courses>>;

  findCourseById(courseId: string): Promise<Courses | undefined>;

  findAll(): Promise<Courses[]>;

  deleteCourses(id: string): Promise<void>;
}
