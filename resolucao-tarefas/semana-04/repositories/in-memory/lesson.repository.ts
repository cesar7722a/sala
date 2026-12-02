import { ConflictError } from "../../errors/conflict-error.js";
import { CreateLessonDTO, Lesson } from "../../types/lesson.types";
import { ILessonRepository } from "../interfaces/lessons.repository.interface.js";

export class InMemoryLessonRepository implements ILessonRepository {
  private lessons: Lesson[] = [];

  findAllByCourse(courseId: string): Lesson[] {
    return this.lessons.filter((l) => l.courseId === courseId);
  }

  findByTitleInCourse(courseId: string, title: string): Lesson | undefined {
    return this.lessons.find(
      (l) => l.courseId === courseId && l.title === title,
    );
  }

  create(data: CreateLessonDTO): Lesson {
    const exitLesson = this.lessons.find(
      (l) => l.title.toLowerCase() === data.title.toLowerCase(),
    );

    if (!exitLesson) {
      throw new ConflictError("Ja temos um curso com este title!!");
    }
    const lesson: Lesson = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date(),
    };

    this.lessons.push(lesson);

    return lesson;
  }
}
