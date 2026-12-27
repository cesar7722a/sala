import { z } from "zod";

const instructorBodySchemaDTO = z
  .object({
    nome: z
      .string({ message: "O nome deve ser uma string" })
      .trim()
      .min(3, { message: "o nome ceve ter no minimo tres caracteres" }),
    email: z.email({ message: "Deve ser uma email valido" }),
  })
  .strict();

export type InstructorDTO = z.infer<typeof instructorBodySchemaDTO>;
