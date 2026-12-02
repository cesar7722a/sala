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

  findAll(): Course[] {
    return this.readFromFile();
  }

  findById(id: string): Course | undefined {
    return this.readFromFile().find((c) => c.id === id);
  }

  findByTitle(title: string): Course | undefined {
    return this.readFromFile().find(
      (c) => c.title.toLowerCase() === title.toLowerCase(),
    );
  }

  create(data: CreateCourseDTO): Course {
    const courses = this.readFromFile();
    const newCourse: Course = {
      id: String(Date.now()),
      title: data.title,
      price: data.price,
      instructorId: data.instructorId,
      createdAt: new Date(),
    };
    courses.push(newCourse);
    this.writeToFile(courses);
    return newCourse;
  }

  delete(id: string): void {
    const courses = this.readFromFile();
    const filtered = courses.filter((c) => c.id !== id);
    this.writeToFile(filtered);
  }
}
