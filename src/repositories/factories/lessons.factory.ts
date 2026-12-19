import { LessonsController } from "../../controllers/lessons.controller.js";
import { LessonsService } from "../../services/lessons.service.js";
import { IPrismaCoursesRepository } from "../prisma/courses.prisma.repository.js";
import { IPrismaLessonsRepository } from "../prisma/lessons.prisma.repository.js";

export function makeLessonsController(): LessonsController {
  const repositoryCourses = new IPrismaCoursesRepository();
  const repositoryLessons = new IPrismaLessonsRepository();

  const serviceLessons = new LessonsService(
    repositoryCourses,
    repositoryLessons,
  );

  return new LessonsController(serviceLessons);
}
