export interface Review {
  id: string;
  courseId: string;
  studentId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface CreateReviewDTO {
  courseId: string;
  studentId: string;
  rating: number;
  comment: string;
}
