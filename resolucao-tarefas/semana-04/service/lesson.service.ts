import { BadRequestError } from "../errors/bad-request-error.js";
import { ConflictError } from "../errors/conflict-error.js";
import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface.js";
import { CreateLessonDTO, Lesson } from "../types/lesson.types";

export class LessonService {
  constructor(private readonly lessonsRepository: ILessonRepository) {}

  createLesson(data: CreateLessonDTO): Lesson {
    if (!Number.isFinite(data.durationMinutes) || data.durationMinutes <= 0) {
      throw new BadRequestError("A duração deve ser um número maior que zero");
    }

    const lesson = this.lessonsRepository.findByTitleInCourse(
      data.courseId,
      data.title,
    );

    if (lesson) {
      throw new ConflictError("ja exite uma aula com esse nome!!");
    }

    const newLesson = this.lessonsRepository.create(data);

    return newLesson;
  }
}
