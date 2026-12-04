import { CreateLessonDTO, Lesson } from "../../types/lesson.types";
import { ILessonRepository } from "../interfaces/lessons.repository.interface.js";

export class InMemoryLessonRepository implements ILessonRepository {
  private lessons: Lesson[] = [
    {
      id: "lesson-001",
      title: "Introdução ao Node.js",
      courseId: "course-001",
      durationMinutes: 30,
      createdAt: new Date("2026-01-11"),
    },
    {
      id: "lesson-002",
      title: "Módulos e CommonJS",
      courseId: "course-001",
      durationMinutes: 45,
      createdAt: new Date("2026-01-12"),
    },
    {
      id: "lesson-003",
      title: "Tipos primitivos e interfaces",
      courseId: "course-002",
      durationMinutes: 40,
      createdAt: new Date("2026-02-16"),
    },
    {
      id: "lesson-004",
      title: "Generics no TypeScript",
      courseId: "course-002",
      durationMinutes: 50,
      createdAt: new Date("2026-02-17"),
    },
    {
      id: "lesson-005",
      title: "Construindo APIs REST com Express",
      courseId: "course-003",
      durationMinutes: 60,
      createdAt: new Date("2026-03-21"),
    },
    {
      id: "lesson-006",
      title: "Introdução ao PostgreSQL",
      courseId: "course-004",
      durationMinutes: 35,
      createdAt: new Date("2026-04-06"),
    },
  ];

  findAllByCourse(courseId: string): Lesson[] {
    return this.lessons.filter((l) => l.courseId === courseId);
  }

  findByTitleInCourse(courseId: string, title: string): Lesson | undefined {
    return this.lessons.find(
      (l) => l.courseId === courseId && l.title === title,
    );
  }

  async findAllLessonsByCourse(coursesId: string): Promise<Lesson[]> {
    const allLesson = this.lessons.filter(
      (lesson) => lesson.courseId === coursesId,
    );

    return allLesson;
  }

  create(data: CreateLessonDTO): Lesson {
    const lesson: Lesson = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date(),
    };

    this.lessons.push(lesson);

    return lesson;
  }
}
