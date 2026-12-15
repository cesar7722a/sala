import { prisma } from "./lib/prisma.js";

async function main() {
  const instructor = await prisma.instructor.upsert({
    where: {
      email: "joao@example.com",
    },
    update: {},
    create: {
      name: "João Manuel",
      email: "joao@example.com",
    },
  });

  const course1 = await prisma.course.upsert({
    where: {
      title: "Node.js para iniciantes",
    },
    update: {},
    create: {
      title: "Node.js para iniciantes",
      description: "Aprende os fundamentos do Node.js.",
      price: 15000.0,
      instructorId: instructor.id,
    },
  });

  const course2 = await prisma.course.upsert({
    where: {
      title: "Prisma ORM",
    },
    update: {},
    create: {
      title: "Prisma ORM",
      description: "Aprende a trabalhar com bases de dados utilizando Prisma.",
      price: 20000.0,
      instructorId: instructor.id,
    },
  });

  console.log("Instrutor:", instructor);
  console.log("Cursos:", course1, course2);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
