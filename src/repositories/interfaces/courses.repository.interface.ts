import {
  Course as Course,
  CreateCourseDTO,
  PaginatedResult,
} from "../../types/course.types.js";

export interface ICoursesRepository {
  findAll(): Promise<Course[]>;
  findById(id: string): Promise<Course | undefined | null>;
  findByTitle(title: string): Promise<Course | undefined | null>;
  publishedCourse(isPublished: boolean, id: string): Promise<Course>;
  create(course: CreateCourseDTO): Promise<Course>;
  findCourseWidhPagination(
    skip: number,
    take: number,
  ): Promise<PaginatedResult<Course>>;
  findCourseByTitle(title: string): Promise<Course[]>;
  delete(id: string): Promise<void>;
}
