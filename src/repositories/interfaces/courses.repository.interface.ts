import { Course as Course, CreateCourseDTO } from "../../types/course.types.js";

export interface ICoursesRepository {
  findAll(): Promise<Course[]>;
  findById(id: string): Promise<Course | undefined | null>;
  findByTitle(title: string): Promise<Course | undefined | null>;
  create(course: CreateCourseDTO): Promise<Course>;
  delete(id: string): Promise<void>;
}
