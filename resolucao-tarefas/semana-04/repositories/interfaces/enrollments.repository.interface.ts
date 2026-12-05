import { CreateEnrollmentDTO, Enrollment } from "../../types/enrollments.types";

export interface IEnrollmentsRepository {
  createStudentsInCourses(data: CreateEnrollmentDTO): Promise<Enrollment>;
}
