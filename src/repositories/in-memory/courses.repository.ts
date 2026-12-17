import type { Course, CreateCourseDTO } from "../../types/course.types.js";
import type { ICoursesRepository } from "../interfaces/courses.repository.interface.js";

export class InMemoryCoursesRepository implements ICoursesRepository {
  private courses: Course[] = [
    {
      id: "1",
      title: "Fundamentos de Node.js e TypeScript",
      price: 15000,
      instructorId: "101",
      description: "Aprenda os fundamentos de Node.js e TypeScript.",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "2",
      title: "TypeScript Avançado",
      price: 20000,
      instructorId: "102",
      description: "Domine conceitos avançados de TypeScript.",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "3",
      title: "Express.js na Prática",
      price: 12000,
      instructorId: "103",
      description: "Aprenda a desenvolver APIs com Express.js.",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  async findAll(): Promise<Course[]> {
    return [...this.courses];
  }

  async findById(id: string): Promise<Course | null> {
    const course = this.courses.find((course) => course.id === id);

    return course ?? null;
  }

  async findByTitle(title: string): Promise<Course | null> {
    const course = this.courses.find(
      (course) => course.title.toLowerCase() === title.toLowerCase(),
    );

    return course ?? null;
  }

  async create(data: CreateCourseDTO): Promise<Course> {
    const newCourse: Course = {
      id: String(Date.now()),
      title: data.title,
      price: data.price,
      instructorId: data.instructorId,
      description: data.description ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.courses.push(newCourse);

    return newCourse;
  }

  async delete(id: string): Promise<void> {
    const index = this.courses.findIndex((course) => course.id === id);

    if (index === -1) {
      throw new Error("Curso não encontrado.");
    }

    this.courses.splice(index, 1);
  }
}
