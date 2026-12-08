import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { IEnrollmentsRepository } from "../repositories/interfaces/enrollments.repository.interface";
import { CreateEnrollmentDTO, Enrollment } from "../types/enrollments.types";

export class FileStorageEnrollmentsRepository implements IEnrollmentsRepository {
  private readonly filePath: string;

  constructor(fileName = "enrollments.json") {
    const dataDir = path.resolve(process.cwd(), "data-tarefas");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, fileName);

    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), "utf-8");
    }
  }

  private readFromFile(): Enrollment[] {
    const raw = fs.readFileSync(this.filePath, "utf-8");
    const parsed = JSON.parse(raw) as Enrollment[];
    return parsed.map((item) => ({
      ...item,
      enrolledAt: new Date(item.enrolledAt),
    }));
  }

  private writeToFile(lessons: Enrollment[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(lessons, null, 2), "utf-8");
  }

  async createStudentsInCourses(
    data: CreateEnrollmentDTO,
  ): Promise<Enrollment> {
    const enrollments = this.readFromFile();
    const newEnrollments: Enrollment = {
      id: crypto.randomUUID(),
      studentId: data.studentId,
      courseId: data.courseId,
      enrolledAt: new Date(),
      status: "active",
    };

    enrollments.push(newEnrollments);

    this.writeToFile(enrollments);

    return newEnrollments;
  }
}
