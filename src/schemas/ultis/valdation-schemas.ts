import { z } from "zod";
export function validation<T extends z.ZodType>(schema: T, body: unknown) {
  return schema.safeParse(body);
}
