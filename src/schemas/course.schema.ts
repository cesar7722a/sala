import { string, z } from "zod";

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
      .max(1000, { message: "A descricao deve ter no maximo 1000 caracteres" })
      .optional(),
    instructorId: z.uuid().trim().min(6),
    level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  })
  .strict();

export const courseParamsIdSchema = z
  .object({
    id: z.uuid(),
  })
  .strict();

export const coursePublishedBodySchema = z
  .object({
    isPublished: z.boolean(),
  })
  .strict();

export const paginstionSchemas = z
  .object({
    page: z.coerce
      .number({ message: "A page deve ser um numero valido" })
      .positive()
      .min(1)
      .default(1),
    limit: z.coerce
      .number({ message: " O limit deve ser um numero" })
      .positive(),
  })
  .strict();

export const courseByTitleSchema = z.object({
  title: z
    .string({ message: "O titulo deve ser uma string" })
    .min(3, { message: "O titulo deve ter no minimo 3 caractere" }),
});

// aula 25

export const courseOfferSchema = z
  .object({
    price: z.number().nonnegative(),
    discountPrice: z.number().nonnegative().optional(),
    isFree: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.discountPrice !== undefined && data.discountPrice >= data.price) {
      ctx.addIssue({
        code: "custom",
        path: ["discountPrice"],
        message: "O disconto deve ser menor que o preco",
      });
    }

    if (data.isFree && data.price === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "O preco deve ser igual a zero",
      });
    }

    if (!data.isFree && data.price < 0) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "O preco deve ser maior que 0",
      });
    }
  });

const priceSchemas = z.preprocess(
  (valor) => (valor === "" ? undefined : valor),
  z.coerce.number().nonnegative().optional(),
);

export const courseQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    minPrice: priceSchemas,
    maxPrice: priceSchemas,
  })
  .refine(
    (data) =>
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice <= data.maxPrice,
    {
      message: "maxPrice deve ser maior ou igual a minPrice",
      path: ["maxPrice"],
    },
  );

export const searchSchema = z
  .object({
    search: z
      .string()
      .trim()
      .optional()
      .transform((valor) => valor?.toLowerCase()),
    sort: z.enum(["price", "-price"]).default("price"),
  })
  .transform(({ search, sort }) => ({
    search,
    sortBy: sort === "-price" ? "price" : "price",
    order: sort === "price" ? "asc" : "desc",
  }));

// src/schemas/course.schema.ts

// export const createCourseBodySchema = z
//   .object({
//     title: z.string().trim().min(3).max(120),

//     description: z.string().trim().min(1).max(1000),

//     price: z.number().positive(),

//     instructorId: z.number().int().positive(),
//   })
//   .strict();

export const courseParamsSchema = z.object({
  id: z.uuid(),
});

export const publishCourseBodySchema = z
  .object({
    isPublished: z.boolean(),
  })
  .strict();

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const createCourseValidation = {
  body: createCourseBodySchema,
};

export const publishCourseValidation = {
  params: courseParamsSchema,
  body: publishCourseBodySchema,
};

export const listCoursesValidation = {
  query: paginationQuerySchema,
};
