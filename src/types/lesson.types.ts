export interface Lesson {
  id: string;
  courseId: string;
  order: number;
  title: string;
  durationMinutes: number;
  createdAt: Date;
}

export interface CreateLessonDTO {
  courseId: string;
  title: string;
  order: number;
  durationMinutes: number;
}
