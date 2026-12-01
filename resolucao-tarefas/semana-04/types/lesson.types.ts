export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  createdAt: Date;
}

export interface CreateLessonDTO {
  courseId: string;
  title: string;
  durationMinutes: number;
}
