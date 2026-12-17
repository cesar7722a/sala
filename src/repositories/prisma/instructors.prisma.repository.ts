import { prisma } from "../../lib/prisma.js";
import { Instructor, InstructorDto } from "../../types/instructors.types.js";
import { IInstructorRepostory } from "../interfaces/instructors.repository.interface.js";

export class IPrismaInstructorRepository implements IInstructorRepostory {
  async create(data: InstructorDto): Promise<Instructor> {
    const instructor = await prisma.instructor.create({
      data: {
        email: data.email,
        name: data.nome,
      },
    });

    return instructor;
  }

  async findAll(): Promise<Instructor[] | null | undefined> {
    const allInstructors = await prisma.instructor.findMany();

    return allInstructors;
  }

  async findById(id: string): Promise<Instructor | null | undefined> {
    const instructorById = await prisma.instructor.findUnique({
      where: { id },
    });

    return instructorById;
  }
}
