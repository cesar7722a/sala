import { prisma } from "../../lib/prisma.js";
import { CreateLessonDTO, Lesson } from "../../types/lesson.types.js";
import { ILessonRepository } from "../interfaces/lessons.repository.interface.js";

export class IPrismaLessonsRepository implements ILessonRepository {
  async create(data: CreateLessonDTO): Promise<Lesson> {
    const lesson = await prisma.lesson.create({
      data: {
        title: data.title,
        order: data.order,
        durationSeconds: data.durationSeconds,
        course: {
          connect: { id: data.courseId },
        },
      },
    });

    return lesson;
  }
}
