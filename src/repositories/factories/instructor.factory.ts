import { InstructorController } from "../../controllers/instructors.controller.js";
import { InstructorService } from "../../services/instructors.service.js";
import { IInstructorRepostory } from "../interfaces/instructors.repository.interface.js";
import { IPrismaInstructorRepository } from "../prisma/instructors.prisma.repository.js";

export function makeInstructorsControllers(): InstructorController {
  const repository: IInstructorRepostory = new IPrismaInstructorRepository();

  const service = new InstructorService(repository);
  return new InstructorController(service);
}
