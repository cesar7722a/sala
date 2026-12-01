export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  createdAt: Date;
}

export interface CreateLssonDTO {
  title: string;
  durationMinutes: number;
}
