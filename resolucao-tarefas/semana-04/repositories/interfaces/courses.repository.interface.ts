import { Courses } from "../../types/courses.types";
import { PaginatedResult } from "../../types/paginated.types";

export interface ICourseRepository {
  findCOursesWithPaginatio(
    page: string,
    limit: number,
  ): PaginatedResult<Courses>;
}
