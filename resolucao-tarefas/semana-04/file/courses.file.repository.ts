import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface";
import { CourseDTO, Courses } from "../types/courses.types";
import { PaginatedResult } from "../types/paginated.types";

export class FileStorageCoursesRepository implements ICourseRepository {
  private readonly filePath: string;

  constructor(fileName = "courses.json") {
    const dataDir = path.resolve(process.cwd(), "data-tarefas");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, fileName);

    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), "utf-8");
    }
  }

  private readFromFile(): Courses[] {
    const raw = fs.readFileSync(this.filePath, "utf-8");
    const parsed = JSON.parse(raw) as Courses[];
    return parsed.map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt),
    }));
  }

  private writeToFile(courses: Courses[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(courses, null, 2), "utf-8");
  }

  async create(data: CourseDTO): Promise<Courses> {
    const allCourses = this.readFromFile();
    const course: Courses = {
      id: crypto.randomUUID(),
      title: data.title,
      createdAt: new Date(),
    };

    allCourses.push(course);
    this.writeToFile(allCourses);

    return course;
  }

  async findCoursesWithPagination(
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Courses>> {
    const startIndex = (page - 1) * limit;

    const data = this.readFromFile().slice(startIndex, startIndex + limit);

    return {
      page: page,
      limit: limit,
      totalItems: this.readFromFile().length,
      totalPages: Math.ceil(this.readFromFile().length / limit),
      data,
    };
  }

  async findCourseById(courseId: string): Promise<Courses | undefined> {
    return this.readFromFile().find((e) => e.id === courseId);
  }

  async findAll(): Promise<Courses[]> {
    return [...this.readFromFile()];
  }

  async deleteCourses(id: string): Promise<void> {
    this.writeToFile(this.readFromFile().filter((course) => course.id !== id));
  }
}
