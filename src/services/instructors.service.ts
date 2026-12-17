import { IInstructorRepostory } from "../repositories/interfaces/instructors.repository.interface.js";
import { InstructorDto } from "../types/instructors.types.js";

export class InstructorService {
  constructor(private readonly instructorsRepository: IInstructorRepostory) {}

  async create(data: InstructorDto) {
    const instructor = await this.instructorsRepository.create(data);

    return instructor;
  }

  async findAll() {
    const allInstructors = await this.instructorsRepository.findAll();
    return allInstructors;
  }

  async findById(id: string) {
    const instructorById = await this.instructorsRepository.findById(id);

    return instructorById;
  }
}
