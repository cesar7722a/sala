import { CreateLessonDTO, Lesson } from "../../types/lesson.types.js";

export interface ILessonRepository {
  // findAllByCourse(courseId: string): Promise<Lesson[]>;

  // findByTitleInCourse(
  //   courseId: string,
  //   title: string,
  // ): Promise<Lesson | undefined>;

  create(data: CreateLessonDTO): Promise<Lesson>;

  // findAllLessonsByCourse(coursesId: string): Promise<Promise<Lesson[]>>;
}
