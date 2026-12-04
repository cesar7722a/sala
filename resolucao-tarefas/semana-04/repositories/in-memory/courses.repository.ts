import { Courses } from "../../types/courses.types";
import { PaginatedResult } from "../../types/paginated.types";
import { ICourseRepository } from "../interfaces/courses.repository.interface";

export class InMemoryCoursesRepository implements ICourseRepository {
  private courses: Courses[] = [
    {
      id: "course-001",
      title: "Node.js do Zero ao Avançado",
      createdAt: new Date("2026-01-10"),
    },
    {
      id: "course-002",
      title: "TypeScript para Backend",
      createdAt: new Date("2026-02-15"),
    },
    {
      id: "course-003",
      title: "Desenvolvimento de APIs com Express",
      createdAt: new Date("2026-03-20"),
    },
    {
      id: "course-004",
      title: "Banco de Dados com PostgreSQL",
      createdAt: new Date("2026-04-05"),
    },
  ];

  async findCoursesWithPagination(
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Courses>> {
    const startIndex = (page - 1) * limit;

    const data = this.courses.slice(startIndex, startIndex + limit);

    return {
      page: page,
      limit: limit,
      totalItems: this.courses.length,
      totalPages: Math.ceil(this.courses.length / limit),
      data,
    };
  }

  async findCourseById(courseId: string): Promise<Courses | undefined> {
    return this.courses.find((e) => e.id === courseId);
  }

  async findAll(): Promise<Courses[]> {
    return [...this.courses];
  }

  async deleteCourses(id: string): Promise<void> {
    this.courses = this.courses.filter((course) => course.id !== id);
  }
}
