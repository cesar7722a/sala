import { prisma } from "./lib/prisma.js";

async function main() {
  const course = await prisma.course.create({
    data: {
      title: "Curso de teste Foreign Key",
      description: "Teste de chave estrangeira.",
      price: 10000,
      instructorId: "00000000-0000-0000-0000-000000000000",
    },
  });

  console.log(course);
}

main()
  .catch((error) => {
    console.error("Erro ao criar curso:", error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
