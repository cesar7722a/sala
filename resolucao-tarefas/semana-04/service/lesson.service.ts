import { ConflictError } from "../errors/conflict-error.js";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface.js";
import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface.js";
import { CreateLessonDTO, Lesson } from "../types/lesson.types.js";

export class LessonService {
  constructor(
    private readonly lessonsRepository: ILessonRepository,
    private readonly coursesRepository: ICourseRepository,
  ) {}

  async findCourseById(courseId: string) {
    const existingCourse =
      await this.coursesRepository.findCourseById(courseId);
    if (existingCourse) {
      throw new ConflictError("Já existe um curso com este ID!");
    }
  }

  async createLesson(data: CreateLessonDTO): Promise<Lesson> {
    await this.findCourseById(data.courseId);

    const newLesson = await this.lessonsRepository.create(data);

    return newLesson;
  }
}
