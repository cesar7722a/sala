import process from "node:process";
import type { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface.js";
import { InMemoryLessonRepository } from "../repositories/in-memory/lesson.repository.js";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository.js";
import { LessonService } from "../service/lesson.service.js";
import { FileStorageLessonRepository } from "../file/lesson.file.repository.js";

export function makeLessonService(): LessonService {
  const storageType = process.env.STORAGE_TYPE ?? "memory";

  if (storageType !== "memory" && storageType !== "file") {
    throw new Error(
      `STORAGE_TYPE inválido: '${storageType}'. Usa 'memory' ou 'file'.`,
    );
  }

  const lessonRepository: ILessonRepository =
    storageType === "file"
      ? new FileStorageLessonRepository()
      : new InMemoryLessonRepository();

  const coursesRepository = new InMemoryCoursesRepository();

  return new LessonService(lessonRepository, coursesRepository);
}
