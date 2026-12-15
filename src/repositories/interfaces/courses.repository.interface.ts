import { Course as Course, CreateCourseDTO } from "../../types/course.types.js";

export interface ICoursesRepository {
  findAll(): Promise<Course[]>;
  findById(id: string): Promise<Course | undefined>;
  findByTitle(title: string): Promise<Course | undefined>;
  create(course: CreateCourseDTO): Promise<Course>;
  delete(id: string): Promise<void>;
}
