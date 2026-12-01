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

export class CoursesService {
  // Injecção de Dependência: recebe o contrato, nunca a implementação presa!
  constructor(private readonly coursesRepository: ICoursesRepository) {}

  listCourses(query: ListCoursesQueryDTO): PaginatedResult<Course> {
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

    let filtered = this.coursesRepository.findAll();

    if (search) {
      const normalized = search.toLowerCase();
      filtered = filtered.filter((c) =>
        c.title.toLowerCase().includes(normalized),
      );
    }

    if (minPrice !== undefined && !Number.isNaN(minPrice)) {
      filtered = filtered.filter((c) => c.price >= minPrice);
    }

    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
      filtered = filtered.filter((c) => c.price <= maxPrice);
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

  getFeaturedCourses(): Course[] {
    return this.coursesRepository.findAll().slice(0, 2);
  }

  getCourseById(id: string): Course {
    const course = this.coursesRepository.findById(id);
    if (!course) {
      throw new NotFoundError(`Curso com ID '${id}' não encontrado!`);
    }
    return course;
  }

  createCourse(data: CreateCourseDTO): Course {
    if (data.price <= 0) {
      throw new AppError("O preço do curso deve ser maior que zero.", 400);
    }

    const existing = this.coursesRepository.findByTitle(data.title);
    if (existing) {
      throw new ConflictError(
        `Já existe um curso com o título '${data.title}'.`,
      );
    }

    return this.coursesRepository.create(data);
  }

  deleteCourse(id: string): void {
    const existing = this.coursesRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Curso com ID '${id}' não encontrado!`);
    }
    this.coursesRepository.delete(id);
  }
}
