import z from "zod";
import { createCourseBodySchema } from "../schemas/course.schema.js";

export interface Course {
  id: string;
  title: string;
  price: Number;
  instructorId: string;
  createdAt: Date;
  description: string | null;
  updatedAt: Date;
}

export type CreateCourseDTO = z.infer<typeof createCourseBodySchema>;

export interface ListCoursesQueryDTO {
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  data: T[];
}
