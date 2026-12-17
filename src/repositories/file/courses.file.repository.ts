import fs from "node:fs";
import path from "node:path";

import type { ICoursesRepository } from "../interfaces/courses.repository.interface.js";
import type { Course, CreateCourseDTO } from "../../types/course.types.js";

export class FileStorageCoursesRepository implements ICoursesRepository {
  private readonly filePath: string;

  constructor(fileName = "courses.json") {
    const dataDir = path.resolve(process.cwd(), "data");

    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    this.filePath = path.join(dataDir, fileName);

    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), "utf-8");
    }
  }

  private readFromFile(): Course[] {
    const raw = fs.readFileSync(this.filePath, "utf-8");

    return JSON.parse(raw) as Course[];
  }

  private writeToFile(courses: Course[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(courses, null, 2), "utf-8");
  }

  async findAll(): Promise<Course[]> {
    return this.readFromFile();
  }

  async findById(id: string): Promise<Course | null> {
    const course = this.readFromFile().find((course) => course.id === id);

    return course ?? null;
  }

  async findByTitle(title: string): Promise<Course | null> {
    const course = this.readFromFile().find(
      (course) => course.title.toLowerCase() === title.toLowerCase(),
    );

    return course ?? null;
  }

  async create(data: CreateCourseDTO): Promise<Course> {
    const courses = this.readFromFile();

    const newCourse: Course = {
      id: String(Date.now()),
      title: data.title,
      price: data.price,
      instructorId: data.instructorId,
      description: data.description ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    courses.push(newCourse);

    this.writeToFile(courses);

    return newCourse;
  }

  async delete(id: string): Promise<void> {
    const courses = this.readFromFile();

    const courseExists = courses.some((course) => course.id === id);

    if (!courseExists) {
      throw new Error("Curso não encontrado.");
    }

    const filteredCourses = courses.filter((course) => course.id !== id);

    this.writeToFile(filteredCourses);
  }
}
