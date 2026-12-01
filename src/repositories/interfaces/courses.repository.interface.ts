import { Course as Course, CreateCourseDTO } from "../../types/course.types.js";

export interface ICoursesRepository {
  findAll(): Course[];
  findById(id: string): Course | undefined;
  findByTitle(title: string): Course | undefined;
  create(course: CreateCourseDTO): Course;
  delete(id: string): void;
}
