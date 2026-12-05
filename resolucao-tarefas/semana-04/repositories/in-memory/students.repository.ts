import { Student } from "../../types/students.types";

export class StudentRespository {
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
}
