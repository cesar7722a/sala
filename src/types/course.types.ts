import { Prisma } from "../generated/prisma/client.js";

export interface Course {
  id: string;
  title: string;
  price: Number;
  instructorId: string;
  createdAt: Date;
  description: string | null;
  updatedAt: Date;
}

export interface CreateCourseDTO {
  title: string;
  price: number;
  instructorId: string;
}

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
