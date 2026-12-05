export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: Date;
  status: "active" | "completed" | "cancelled";
}

export interface CreateEnrollmentDTO {
  studentId: string;
  courseId: string;
}
