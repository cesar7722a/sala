import {
  Instructor,
  InstructorDto,
  InstructorSelect,
} from "../../types/instructors.types.js";

export interface IInstructorRepostory {
  create(data: InstructorDto): Promise<Instructor>;
  findAll(): Promise<Instructor[] | null | undefined>;
  findById(id: string): Promise<InstructorSelect | null>;
}
