import { number, z } from "zod";

const courseSchema = z
  .object({
    title: z.string(),
    price: z.number("deve ser um numero"),
    instructorId: z.uuid().trim().min(6),
  })
  .strict();

export type CreateCOurseDTO = z.infer<typeof courseSchema>;

const input = {
  title: "node js",
  price: "12345",
  instructorId: "qw949209230932",
  isPublished: true,
};

// const result = courseSchema.safeParse({
//   title: "node js",
//   price: "12345",
//   instructorId: "qw949209230932",
//   isPublished: true,
// });

// if (!result.success) {
//   console.log(result.error.issues);
//   result.error.issues.forEach((issue) => {
//     console.log(`${issue.path.join(".")}: ${issue.message}`);
//   });
// }

// console.log(result.data);

// const novoResult = courseSchema.parse({
//   title: "node js",
//   price: 12345,
//   instructorId: "qw94920923093",
// });

// console.log(novoResult);

//const courseLevelSchema = z
//  .enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"])
//  .default("BEGINNER");

//const leve = courseLevelSchema.safeParse("INTERMEDIATE");

//console.log(leve);

// function expectValid(schema, input: CreateCOurseDTO) {
//   const result = schema.safeParse(input);

//   if (!result.success) {
//     console.log(result.error.issues);
//     result.error.issues.forEach((issue) => {
//       console.log(`${issue.path.join(".")}: ${issue.message}`);
//     });
//     return result.error.issues;
//   }

//   return result.data;
// }

// console.log(expectValid(courseSchema, input));

// pratica aula 25

// const tagSchema = z.array(z.string().trim().min(1)).min(1).max(10);

// const result = tagSchema.safeParse(["backend", "typescript"]);

// if (!result.success) {
//   console.log(result.error.issues);
// }

// console.log(result.data);

// const updateCourseBodySchema = courseSchema.partial();

// console.log(z.coerce.number().safeParse("1e309"));

// const limitSchema = z.coerce.number().int().min(1).max(20).default(5);

// const result = limitSchema.safeParse(2.5);

// if (!result.success) {
//   console.log(result.error.issues);
// }

// console.log(result.data);

// const durationSchema = z.coerce
//   .number()
//   .int()
//   .refine((n) => n >= 60, {
//     message: "A aula deve durar pelo menos 60 segundos.",
//   });

// const result = durationSchema.safeParse(600);

// if (!result.success) {
//   console.log(result.error.issues);
// }

// console.log(result.data);

// const priceSchema = z
//   .preprocess(
//     (valor) => (valor === "" ? undefined : valor),
//     z.number().nonnegative(),
//   )
//   .optional();

// const priceRangeSchema = z
//   .object({
//     minPrice: priceSchema,
//     maxPrice: priceSchema,
//   })
//   .superRefine((data, ctx) => {
//     if (
//       data.minPrice !== undefined &&
//       data.maxPrice !== undefined &&
//       data.minPrice > data.maxPrice
//     ) {
//       ctx.addIssue({
//         code: "custom",
//         path: ["maxPrice"],
//         message: "O maxprice deve ser maior ou igual a minPrice",
//       });
//     }
//   });

const isoDateSchema = z.iso.date().transform((valor) => new Date(valor));

type IsoDate = z.infer<typeof isoDateSchema>;

const result = isoDateSchema.parse("2026-13-50");

console.log(result);
console.log(result instanceof Date);

const createReviewBodySchema = z
  .object({
    rating: z.int().min(1).max(5),
    comment: z.preprocess(
      (valor) => (valor === "" ? undefined : valor),
      z.string().trim().min(5).max(500),
    ),
    studentId: z.uuid(),
    courseId: z.uuid(),
  })
  .superRefine((data, ctx) => {
    if (data.comment.length > 501 || data.comment.length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["comment"],
        message: "comment nao deve ter menos de 5 ou maior de 500 caracteres",
      });
    }
  });
