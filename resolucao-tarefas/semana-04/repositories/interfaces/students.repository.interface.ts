import { Student, StudentDTO } from "../../types/students.types";

export interface IStudentsRepository {
  createStudent(data: StudentDTO): Promise<Student>;
  findStudentById(studentId: string): Promise<Student | undefined>;
  findAllStdents(): Promise<Student[]>;
}
