import { z } from "zod";

const courseSchema = z.object({
  title: z.string(),
  price: z.number("deve ser um numero"),
  instructorId: z.string(),
});

// const result = courseSchema.safeParse({
//   title: "node js",
//   price: "12345",
//   instructorId: "qw949209230932",
// });

// if (!result.success) {
//   console.log(result.error.issues);
// }

//console.log(result.data);

const novoResult = courseSchema.parse({
  title: "node js",
  price: "12345",
  instructorId: "qw949209230932",
});

console.log(novoResult);
