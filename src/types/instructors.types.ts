import { Course } from "./course.types.js";

export interface Instructor {
  id: string;
  name: string;
  courses?: Course[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InstructorDto {
  nome: string;
  email: string;
}

export interface InstructorSelect {
  id: string;
  name: string;
}
