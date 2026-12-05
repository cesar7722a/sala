import { IStudentsRepository } from "../repositories/interfaces/students.repository.interface";
import { Student, StudentDTO } from "../types/students.types";

export class StudentsService {
  constructor(private readonly studentsRepository: IStudentsRepository) {}

  async createStudent(data: StudentDTO): Promise<Student> {
    return await this.studentsRepository.createStudent(data);
  }

  async findAllStudents(): Promise<Student[]> {
    return await this.studentsRepository.findAllStdents();
  }

  async findStudentById(studentId: string): Promise<Student | undefined> {
    return await this.studentsRepository.findStudentById(studentId);
  }
}
