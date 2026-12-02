import process from "node:process";
import { CoursesController } from "../../controllers/courses.controller.js";
import { ICoursesRepository } from "../interfaces/courses.repository.interface.js";
import { FileStorageCoursesRepository } from "../file/courses.file.repository.js";
import { InMemoryCoursesRepository } from "../in-memory/courses.repository.js";
import { CoursesService } from "../../services/courses.service.js";

export function makeCoursesController(): CoursesController {
  const storageType = process.env.STORAGE_TYPE ?? "memory";

  const repository: ICoursesRepository =
    storageType === "file"
      ? new FileStorageCoursesRepository()
      : new InMemoryCoursesRepository();

  const service = new CoursesService(repository);
  return new CoursesController(service);
}
