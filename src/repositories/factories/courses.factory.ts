import process from "node:process";
import { CoursesController } from "../../controllers/courses.controller.js";
import { ICoursesRepository } from "../interfaces/courses.repository.interface.js";
import { FileStorageCoursesRepository } from "../file/courses.file.repository.js";
import { CoursesService } from "../../services/courses.service.js";
import { IPrismaCoursesRepository } from "../prisma/courses.prisma.repository.js";
import { IPrismaInstructorRepository } from "../prisma/instructors.prisma.repository.js";

export function makeCoursesController(): CoursesController {
  const storageType = process.env.STORAGE_TYPE ?? "prisma";

  const repository: ICoursesRepository =
    storageType === "prisma"
      ? new IPrismaCoursesRepository()
      : new FileStorageCoursesRepository();

  const repositoryInstructor = new IPrismaInstructorRepository();

  const service = new CoursesService(repository, repositoryInstructor);
  return new CoursesController(service);
}
