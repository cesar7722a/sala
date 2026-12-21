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

  async listCourses(
    query: ListCoursesQueryDTO,
  ): Promise<PaginatedResult<Course>> {
    const { search, minPrice, maxPrice } = query;

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      throw new AppError(
        "O preço mínimo não pode ser superior ao preço máximo!",
        400,
      );
    }

    const page = Math.max(1, query.page || 1);
    const limit = Math.min(20, Math.max(1, query.limit || 5));

    let filtered = await this.coursesRepository.findAll();

    if (search) {
      const normalized = search.toLowerCase();
      filtered = filtered.filter((c) =>
        c.title.toLowerCase().includes(normalized),
      );
    }

    if (minPrice !== undefined && !Number.isNaN(minPrice)) {
      filtered = filtered.filter((c) => Number(c.price) >= minPrice);
    }

    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
      filtered = filtered.filter((c) => Number(c.price) <= maxPrice);
    }

    const startIndex = (page - 1) * limit;
    const paginatedData = filtered.slice(startIndex, startIndex + limit);

    return {
      page,
      limit,
      totalItems: filtered.length,
      totalPages: Math.ceil(filtered.length / limit),
      data: paginatedData,
    };
  }

  async getFeaturedCourses(): Promise<Course[]> {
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
