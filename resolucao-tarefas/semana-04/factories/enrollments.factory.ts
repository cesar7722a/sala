import { EnrollmentsController } from "../controllers/enrollments.controller.js";
import { FileStorageEnrollmentsRepository } from "../file/enrollments.file.repository";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository";
import { InMemoryEnrollmentsRepository } from "../repositories/in-memory/enrrollments.repository";
import { IEnrollmentsRepository } from "../repositories/interfaces/enrollments.repository.interface.js";
import { EnrollmentsService } from "../service/enrollments.service.js";

export function makeEnrollmentsController(): EnrollmentsController {
  const storageType = process.env.STORAGE_TYPE ?? "memory";

  if (storageType !== "memory" && storageType !== "file") {
    throw new Error(
      `STORAGE_TYPE inválido: '${storageType}'. Usa 'memory' ou 'file'.`,
    );
  }

  const enrollmentsRepository: IEnrollmentsRepository =
    storageType === "file"
      ? new FileStorageEnrollmentsRepository()
      : new InMemoryEnrollmentsRepository();
  const coursesRepository = new InMemoryCoursesRepository();
  const enrollmentsService = new EnrollmentsService(
    enrollmentsRepository,
    coursesRepository,
  );

  return new EnrollmentsController(enrollmentsService);
}
