import { prisma } from "./lib/prisma.js";
import { fakerPT_PT as faker } from "@faker-js/faker";

async function main() {
  const TOTAL_COURSES = 3000;
  const BATCH_SIZE = 500;

  console.log("A iniciar a população dos cursos...");

  // Buscar todos os instructors existentes
  const instructors = await prisma.instructor.findMany({
    select: {
      id: true,
    },
  });

  if (instructors.length === 0) {
    throw new Error("Não existem instructors. Cria instructors primeiro.");
  }

  console.log(`${instructors.length} instructors encontrados.`);

  // Níveis disponíveis no enum CourseLevel
  const levels = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

  let totalCreated = 0;

  for (let i = 0; i < TOTAL_COURSES; i += BATCH_SIZE) {
    const batchSize = Math.min(BATCH_SIZE, TOTAL_COURSES - i);

    const courses = Array.from({ length: batchSize }, (_, index) => {
      const instructor = faker.helpers.arrayElement(instructors);

      const courseNumber = i + index + 1;

      return {
        title: `${faker.word.words(3)} - Curso ${courseNumber}`,
        description: faker.lorem.paragraph(),
        price: faker.number.float({
          min: 5000,
          max: 100000,
          fractionDigits: 2,
        }),
        instructorId: instructor.id,
        isPublished: faker.datatype.boolean(),
        level: faker.helpers.arrayElement(levels),
      };
    });

    const result = await prisma.course.createMany({
      data: courses,
      skipDuplicates: true,
    });

    totalCreated += result.count;

    console.log(
      `Lote ${Math.floor(i / BATCH_SIZE) + 1}: ${result.count} cursos criados`,
    );
  }

  const totalCourses = await prisma.course.count();

  console.log("--------------------------------");
  console.log("POPULAÇÃO DE CURSOS CONCLUÍDA!");
  console.log(`Novos cursos: ${totalCreated}`);
  console.log(`Total de cursos na BD: ${totalCourses}`);
  console.log("--------------------------------");
}

main()
  .catch((error) => {
    console.error("Erro ao criar cursos:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
