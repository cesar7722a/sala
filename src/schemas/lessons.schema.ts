import { z } from "zod";

const createLessonBodySchema = z.object({
  title: z
    .string({ message: "O titulo deve ser uma string" })
    .min(3, { message: "O titulo deve ter no minimo 3 caracteres" }),
  duratonSeconds: z.int().positive(),
  order: z.int().positive(),
  courseId: z.uuid(),
});

const result = createLessonBodySchema.safeParse({
  title: "introducao",
  duratonSeconds: 1234232,
  order: 1,
  courseId: "qoioeiqoowiqkmsoqwoijmlakmoiqoi",
});

if (!result.success) {
  console.log(result.error.issues);
  result.error.issues.forEach((issues) =>
    console.log(`${issues.path.join(".")}: ${issues.message}`),
  );
}

console.log(result.data);
