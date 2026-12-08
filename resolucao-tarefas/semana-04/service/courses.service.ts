import { ConflictError } from "../errors/conflict-error";
import { NotFoundError } from "../errors/not-found-error";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface";
import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface";
import { CourseDTO, Courses } from "../types/courses.types";
import { PaginatedResult } from "../types/paginated.types";

export class CoursesService {
  constructor(
    private readonly coursesRepository: ICourseRepository,
    private readonly lessonsRepository: ILessonRepository,
  ) {}

  async create(data: CourseDTO): Promise<Courses> {
    const courses = await this.coursesRepository.create(data);
    return courses;
  }

  async allCourses() {
    return await this.coursesRepository.findAll();
  }

  async getCoursesWithPagination(
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Courses>> {
    return await this.coursesRepository.findCoursesWithPagination(page, limit);
  }

  async findCourseById(id: string): Promise<Courses | undefined> {
    const oneCourse = await this.coursesRepository.findCourseById(id);

    if (!oneCourse) {
      throw new NotFoundError("Course not find");
    }

    return oneCourse;
  }

  async deleteCourses(courseId: string) {
    const exitLessons =
      await this.lessonsRepository.findAllLessonsByCourse(courseId);

    if (exitLessons.length > 0) {
      throw new ConflictError(
        "Não é possível eliminar um curso que possui aulas publicadas.",
      );
    }

    await this.coursesRepository.deleteCourses(courseId);
  }
}
