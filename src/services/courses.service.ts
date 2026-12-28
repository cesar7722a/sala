import type { ICoursesRepository } from "../repositories/interfaces/courses.repository.interface.js";
import type {
  Course,
  CreateCourseDTO,
  ListCoursesQueryDTO,
  PaginatedResult,
} from "../types/course.types.js";
import { AppError } from "../errors/AppError.js";
import ConflictError from "../errors/ConflictError.js";
import NotFoundError from "../errors/NotFoundError.js";
import { IInstructorRepostory } from "../repositories/interfaces/instructors.repository.interface.js";

export class CoursesService {
  // Injecção de Dependência: recebe o contrato, nunca a implementação presa!
  constructor(
    private readonly coursesRepository: ICoursesRepository,
    private readonly instructorRepository: IInstructorRepostory,
  ) {}

  async listCourses(): Promise<Course[]> {
    return await this.coursesRepository.findAll();
  }

  async getCourseById(id: string): Promise<Course | null | undefined> {
    const course = await this.coursesRepository.findById(id);
    if (!course) {
      throw new NotFoundError(`Curso com ID '${id}' não encontrado!`);
    }
    return course;
  }

  async createCourse(data: CreateCourseDTO): Promise<Course> {
    if (data.price <= 0) {
      throw new AppError("O preço do curso deve ser maior que zero.", 400);
    }

    const exitInstructor = await this.instructorRepository.findById(
      data.instructorId,
    );

    if (!exitInstructor) {
      throw new NotFoundError("Nao exite um instrutor com este ID!!");
    }

    const existing = await this.coursesRepository.findByTitle(data.title);
    if (existing) {
      throw new ConflictError(
        `Já existe um curso com o título '${data.title}'.`,
      );
    }

    return await this.coursesRepository.create(data);
  }

  async deleteCourse(id: string): Promise<void> {
    const existing = await this.coursesRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Curso com ID '${id}' não encontrado!`);
    }
    await this.coursesRepository.delete(id);
  }

  async publishedCourse(isPublished: boolean, id: string) {
    return await this.coursesRepository.publishedCourse(isPublished, id);
  }

  async findCourseWithPagination(
    skip: number,
    take: number,
  ): Promise<PaginatedResult<Course>> {
    const courseWithPaginatio =
      await this.coursesRepository.findCourseWidhPagination(skip, take);
    return {
      page: courseWithPaginatio.page,
      limit: courseWithPaginatio.limit,
      totalItems: courseWithPaginatio.totalItems,
      totalPages: courseWithPaginatio.totalPages,
      data: courseWithPaginatio.data,
    };
  }

  async findCourseByTitle(title: string) {
    const course = await this.coursesRepository.findByTitle(title);
    return course;
  }
}
