import { CreateEnrollmentDTO, Enrollment } from "../../types/enrollments.types";
import { IEnrollmentsRepository } from "../interfaces/enrollments.repository.interface";

export class InMemoryEnrollmentsRepository implements IEnrollmentsRepository {
  private enrollments: Enrollment[] = [
    {
      id: "enrollment-001",
      studentId: "student-001",
      courseId: "course-001",
      enrolledAt: new Date("2026-02-01"),
      status: "active",
    },
    {
      id: "enrollment-002",
      studentId: "student-002",
      courseId: "course-001",
      enrolledAt: new Date("2026-02-03"),
      status: "active",
    },
    {
      id: "enrollment-003",
      studentId: "student-003",
      courseId: "course-002",
      enrolledAt: new Date("2026-02-18"),
      status: "active",
    },
    {
      id: "enrollment-004",
      studentId: "student-001",
      courseId: "course-003",
      enrolledAt: new Date("2026-03-22"),
      status: "active",
    },
    {
      id: "enrollment-005",
      studentId: "student-004",
      courseId: "course-003",
      enrolledAt: new Date("2026-03-25"),
      status: "completed",
    },
    {
      id: "enrollment-006",
      studentId: "student-005",
      courseId: "course-004",
      enrolledAt: new Date("2026-04-10"),
      status: "active",
    },
    {
      id: "enrollment-007",
      studentId: "student-002",
      courseId: "course-004",
      enrolledAt: new Date("2026-04-12"),
      status: "active",
    },
    {
      id: "enrollment-008",
      studentId: "student-003",
      courseId: "course-001",
      enrolledAt: new Date("2026-02-20"),
      status: "cancelled",
    },
  ];

  async createStudentsInCourses(
    data: CreateEnrollmentDTO,
  ): Promise<Enrollment> {
    const enrollments: Enrollment = {
      id: crypto.randomUUID(),
      studentId: data.studentId,
      courseId: data.courseId,
      enrolledAt: new Date(),
      status: "active",
    };

    this.enrollments.push(enrollments);

    return enrollments;
  }
}
