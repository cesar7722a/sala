export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  createdAt: Date;
}

export interface CreateLssonDTO {
  courseId: string;
  title: string;
  durationMinutes: number;
}
