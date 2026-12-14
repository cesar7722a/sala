import { prisma } from "./lib/prisma.js";

async function main() {
  const instructors = await prisma.instructor.findMany();
  const courses = await prisma.course.findMany();
  const lessons = await prisma.lesson.findMany();

  console.log("Ligação à base de dados bem-sucedida!");

  console.log({
    instructors: instructors.length,
    courses: courses.length,
    lessons: lessons.length,
  });
}

main()
  .catch((error) => {
    console.error("Erro ao comunicar com a base de dados:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
