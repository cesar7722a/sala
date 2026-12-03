import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface.js";
import { CreateLessonDTO, Lesson } from "../types/lesson.types";

export class LessonService {
  constructor(private readonly lessonsRepository: ILessonRepository) {}

  createLesson(data: CreateLessonDTO): Lesson {
    const newLesson = this.lessonsRepository.create(data);

    return newLesson;
  }
}
