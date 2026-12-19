import NotFoundError from "../errors/NotFoundError.js";
import { ICoursesRepository } from "../repositories/interfaces/courses.repository.interface.js";
import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface.js";
import { CreateLessonDTO } from "../types/lesson.types.js";

export class LessonsService {
  constructor(
    private readonly coursesRepository: ICoursesRepository,
    private readonly lessonsRepository: ILessonRepository,
  ) {}

  async create(data: CreateLessonDTO) {
    const exitCourseWithId = await this.coursesRepository.findById(
      data.courseId,
    );

    if (!exitCourseWithId) {
      throw new NotFoundError("Não exite course com este Id");
    }

    return await this.lessonsRepository.create(data);
  }
}
