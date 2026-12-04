import { CreateLessonDTO, Lesson } from "../../types/lesson.types";

export interface ILessonRepository {
  findAllByCourse(courseId: string): Lesson[];

  findByTitleInCourse(courseId: string, title: string): Lesson | undefined;

  create(data: CreateLessonDTO): Lesson;

  findAllLessonsByCourse(coursesId: string): Promise<Lesson[]>;
}
