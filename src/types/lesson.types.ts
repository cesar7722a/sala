export interface Lesson {
  id: string;
  courseId: string;
  order: number;
  title: string;
  durationSeconds: number;
  createdAt: Date;
}

export interface CreateLessonDTO {
  courseId: string;
  title: string;
  order: number;
  durationSeconds: number;
}
