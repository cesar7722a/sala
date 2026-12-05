import { Student, StudentDTO } from "../../types/students.types.js";
import { IStudentsRepository } from "../interfaces/students.repository.interface.js";

export class InMemoryStudentRespository implements IStudentsRepository {
  private students: Student[] = [
    {
      id: "student-001",
      name: "Carlos António",
      email: "carlos@email.com",
      createdAt: new Date("2026-01-10"),
    },
    {
      id: "student-002",
      name: "Maria José",
      email: "maria@email.com",
      createdAt: new Date("2026-01-12"),
    },
    {
      id: "student-003",
      name: "Pedro Manuel",
      email: "pedro@email.com",
      createdAt: new Date("2026-01-15"),
    },
    {
      id: "student-004",
      name: "Ana Paula",
      email: "ana@email.com",
      createdAt: new Date("2026-01-20"),
    },
    {
      id: "student-005",
      name: "João Miguel",
      email: "joao@email.com",
      createdAt: new Date("2026-01-25"),
    },
  ];

  async createStudent(data: StudentDTO): Promise<Student> {
    const student = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      createdAt: new Date(),
    };

    this.students.push(student);

    return student;
  }

  async findAllStdents(): Promise<Student[]> {
    return this.students;
  }

  async findStudentById(studentId: string): Promise<Student | undefined> {
    return this.students.find((e) => e.id === studentId);
  }
}
