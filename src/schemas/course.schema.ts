import { z } from "zod";

export const createCourseBodySchema = z
  .object({
    title: z
      .string({ message: "O titulo deve ser uma strng" })
      .trim()
      .min(3, { message: "O titulo deve ter no minimo 3 caracteres" })
      .max(120, { message: "O titulo deve ter no maximo 120 caracter" }),
    price: z
      .number({ message: "O preco deve ser um numero" })
      .positive({ message: "o preco deve ter um valor positivo" }),
    description: z
      .string({ message: "A descrição deve ser um string" })
      .trim()
      .max(1000, { message: "A descricao deve ter no maximo 1000 caracteres" }),
    instructorId: z.uuid().trim().min(6),
    level: z
      .enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"])
      .default("BEGINNER")
      .optional(),
  })
  .strict();

export type CreateCourseDTO = z.infer<typeof createCourseBodySchema>;
