# Aula 23 — Consultas com Prisma Client, Prevenção de N+1 e `PrismaCoursesRepository`

- **Data:** 2026-12-15 (Terça-feira)
- **Semana:** Semana 05 — Bases de Dados Relacionais e ORM (PostgreSQL & Prisma)
- **Objectivo:** Dominar consultas com `PrismaClient` (`findMany`, `findUnique`, `create`, `update`, `delete`), filtros (`where`), projecção (`select`), inclusão de relações (`include`) para evitar o problema **N+1**, e ligar o PostgreSQL à nossa arquitectura da Semana 04 (`PrismaCoursesRepository`).

---

## 1. O Problema N+1 e Como o Prisma o Resolve

- **Problema N+1:** Fazer 1 query para listar `N` cursos e depois `N` queries separadas dentro de um `for` para buscar o instrutor ou as aulas de cada curso.
- **Solução (`include` / `select`):** O Prisma resolve tudo numa consulta optimizada!

```typescript
// ✅ Carrega cursos + nome do instrutor sem vazar email nem timestamps internos
const courses = await prisma.course.findMany({
  where: { isPublished: true },
  include: {
    instructor: {
      select: { id: true, name: true },
    },
  },
  orderBy: { createdAt: "desc" },
});
```

---

## 2. "Como Criar do Zero" — `PrismaClient` Singleton (Prisma 7 + `@prisma/adapter-pg`)

No Prisma 7 com `output = "../src/generated/prisma"`, criamos uma instância única em `src/lib/prisma.ts`:

```typescript
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

export const prisma = new PrismaClient({ adapter });
```

---

## 3. Ligar ao DIP da Semana 04 (`PrismaCoursesRepository`)

Para que o `CoursesService` funcione tanto com `InMemory`, `FileStorage` como `Prisma`, actualizamos o contrato `ICoursesRepository` para devolver `Promise<...>`:

```typescript
export interface ICoursesRepository {
  findAll(): Promise<Course[]>;
  findById(id: string): Promise<Course | undefined>;
  findByTitle(title: string): Promise<Course | undefined>;
  create(data: CreateCourseDTO): Promise<Course>;
  delete(id: string): Promise<void>;
}
```

E implementamos `src/repositories/prisma/courses.prisma.repository.ts` usando `prisma.course.findMany`, `findUnique`, `create` e `delete` — depois é só adicionar `case "prisma":` na nossa Factory (`makeCoursesController`)!
