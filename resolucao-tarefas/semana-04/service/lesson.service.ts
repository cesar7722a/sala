import { NotFoundError } from "../errors/not-found-error.js";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface.js";
import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface.js";
import { Courses } from "../types/courses.types.js";
import { CreateLessonDTO, Lesson } from "../types/lesson.types";

export class LessonService {
  constructor(
    private readonly lessonsRepository: ILessonRepository,
    private readonly coursesRepository: ICourseRepository,
  ) {}

  findCousesById(course: string): Courses {
    const exitCourse = this.coursesRepository.findCourseById(course);
    if (!exitCourse) throw new NotFoundError("Curso nao encontrado");
    return exitCourse;
  }
  createLesson(data: CreateLessonDTO): Lesson {
    this.findCousesById(data.courseId);
    const newLesson = this.lessonsRepository.create(data);
    return newLesson;
  }
}
