export interface Student {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

export interface StudentDTO {
  name: string;
  email: string;
}
