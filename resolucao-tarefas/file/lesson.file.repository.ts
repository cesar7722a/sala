import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ILessonRepository } from "../semana-04/repositories/interfaces/lessons.repository.interface";
import { CreateLessonDTO, Lesson } from "../semana-04/types/lesson.types";

export class FileStorageLessonRepository implements ILessonRepository {
  private readonly filePath: string;

  constructor(fileName = "lessons.json") {
    const dataDir = path.resolve(process.cwd(), "data-tarefas");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, fileName);

    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), "utf-8");
    }
  }

  private readFromFile(): Lesson[] {
    const raw = fs.readFileSync(this.filePath, "utf-8");
    const parsed = JSON.parse(raw) as Lesson[];
    // Tarefa 09: reconstruir createdAt como Date real!
    return parsed.map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt),
    }));
  }

  private writeToFile(lessons: Lesson[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(lessons, null, 2), "utf-8");
  }

  findAllByCourse(courseId: string): Lesson[] {
    return this.readFromFile().filter((l) => l.courseId === courseId);
  }

  findByTitleInCourse(courseId: string, title: string): Lesson | undefined {
    return this.readFromFile().find(
      (l) =>
        l.courseId === courseId &&
        l.title.toLowerCase() === title.toLowerCase(),
    );
  }

  create(data: CreateLessonDTO): Lesson {
    const lessons = this.readFromFile();
    const newLesson: Lesson = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date(),
    };
    lessons.push(newLesson);
    this.writeToFile(lessons);
    return newLesson;
  }

  async findAllLessonsByCourse(coursesId: string): Promise<Lesson[]> {
    return this.findAllByCourse(coursesId);
  }
}
