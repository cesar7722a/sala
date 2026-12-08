import { CoursesController } from "../controllers/courses.controller";
import { FileStorageCoursesRepository } from "../file/courses.file.repository";
import { FileStorageLessonRepository } from "../file/lesson.file.repository";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository";
import { InMemoryLessonRepository } from "../repositories/in-memory/lesson.repository";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface";
import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface";
import { CoursesService } from "../service/courses.service";

export function makeCoursesController(): CoursesController {
  const storageType = process.env.STORAGE_TYPE ?? "memory";

  if (storageType !== "memory" && storageType !== "file") {
    throw new Error(
      `STORAGE_TYPE inválido: '${storageType}'. Usa 'memory' ou 'file'.`,
    );
  }

  const coursesRepository: ICourseRepository =
    storageType === "file"
      ? new FileStorageCoursesRepository()
      : new InMemoryCoursesRepository();

  const lessonsRepository: ILessonRepository =
    storageType === "file"
      ? new FileStorageLessonRepository()
      : new InMemoryLessonRepository();

  const coursesService = new CoursesService(
    coursesRepository,
    lessonsRepository,
  );

  return new CoursesController(coursesService);
}
