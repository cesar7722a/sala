# Tarefas Diárias — Aula 22: PostgreSQL, Modelação Relacional e Prisma Schema

- **Data:** 2026-12-14
- **Módulo:** Semana 05 — Bases de Dados Relacionais e ORM (PostgreSQL & Prisma)
- **Objectivo:** Dominar a sintaxe do `schema.prisma`, modelar relações `1:N` e `N:N`, configurar enums e índices, e gerir migrações com a CLI do Prisma.

---

## Orientações

1. Testa os comandos Prisma no terminal e verifica sempre `npx prisma validate` após editar modelos.
2. Usa a convenção `snake_case` nas tabelas/colunas SQL (`@@map` e `@map`) e `camelCase` nos modelos TypeScript.
3. Marca `[x]` apenas após validar o schema e/ou testar na base de dados.

---

# 🟢 Nível 1 — Fundamentos do `schema.prisma` (1–5)

## Tarefa 01 — Anatomia Básica (`datasource` e `generator`)

**Objectivo:** Configurar correctamente a ligação ao PostgreSQL.

**Enunciado:** Escreve os blocos `generator client` e `datasource db` para PostgreSQL lendo a variável `DATABASE_URL` do `.env`. Explica para que serve o comando `npx prisma generate`.

o comando serve para gerar o prisma cliente que é responsavel por permitir a facilitar a comounicação do codico com a base de dados.

- [x] Concluído

---

## Tarefa 02 — Primeiro `model` com UUID e Timestamps

**Objectivo:** Modelar uma tabela com boas práticas.

**Enunciado:** Escreve o modelo `Student` no `schema.prisma` com os campos: `id` (UUID automático), `name` (String), `email` (String único), `createdAt` (data de criação automática) e `updatedAt` (actualizado automaticamente com `@updatedAt`), mapeado para a tabela `students`.

**Dica de arranque:**

```prisma
model Student {
  id        String   @id @default(uuid())
    nome String
    email String @unique
    createdAt DateTime @default(now()) @map("created_at")
    updatedAt DateTime @default(now()) @map("updated_at")

    @@map("students")
}
```

- [x] Concluído

---

## Tarefa 03 — Convenção `@map` e `@@map`

**Objectivo:** Separar nomenclatura de código da nomenclatura SQL.

**Enunciado:** Dado um campo `durationMinutes Int` e uma tabela `VideoLesson`, escreve os atributos Prisma necessários para que no PostgreSQL a coluna se chame `duration_minutes` e a tabela se chame `video_lessons`.

- [x] Concluído

---

## Tarefa 04 — Campos Opcionais (`?`) e Valores Padrão (`@default`)

**Objectivo:** Distinguir colunas `NOT NULL` de colunas opcionais.

**Enunciado:** Adiciona ao modelo `Course`:

- `description` (texto opcional: `String?`)
- `isPublished` (booleano com valor padrão `false`)
- `price` (inteiro em cêntimos com valor padrão `0`)
- [x] Concluído

---

## Tarefa 05 — Uso de `enum` no PostgreSQL

**Objectivo:** Restringir valores permitidos a nível de base de dados.

**Enunciado:** Cria um `enum CourseLevel` com os valores `BEGINNER`, `INTERMEDIATE`, `ADVANCED` e adiciona o campo `level CourseLevel @default(BEGINNER)` ao modelo `Course`.

- [x] Concluído

---

# 🟡 Nível 2 — Relações `1:N` e Integridade Referencial (6–10)

## Tarefa 06 — Relação `1:N` entre `Instructor` e `Course`

**Objectivo:** Ligar tabelas com chave estrangeira (`@relation`).

**Enunciado:** Escreve os dois modelos onde um `Instructor` pode ter vários `Course[]`, mas cada `Course` pertence a exactamente um `Instructor` (`instructorId`).

- [x] Concluído

---

## Tarefa 07 — Relação `1:N` entre `Course` e `Lesson` com `onDelete: Cascade`

**Objectivo:** Compreender acções referenciais ao eliminar registos pai.

**Enunciado:** Configura a relação entre `Course` e `Lesson` com `onDelete: Cascade`. Explica o que acontece na base de dados se eliminares um curso que tinha 10 aulas associadas.
se utilizarmos o onDelete cascade quando eliminarmos um curso da lesson que faz parte do mesmo course sera eliminados juntos com o courses

- [x] Concluído

---

## Tarefa 08 — Relação `N:N` Explícita (`Student` <-> `Enrollment` <-> `Course`)

**Objectivo:** Modelar matrículas com metadados (`enrolledAt`).

**Enunciado:** Em vez de uma relação implícita, cria o modelo intermediário `Enrollment` ligando `Student` e `Course`, garantindo com `@@unique([studentId, courseId])` que o mesmo aluno não se pode inscrever duas vezes no mesmo curso!

- [x] Concluído

---

## Tarefa 09 — Índices de Performance (`@@index`)

**Objectivo:** Acelerar consultas frequentes.

**Enunciado:** Na nossa Plataforma de Vídeo-Aulas filtramos frequentemente cursos por `instructorId` e `isPublished`. Adiciona um índice `@@index([instructorId])` no modelo `Course` e explica por que razão índices melhoram a leitura (`SELECT`).

Os índices (Indexes) melhoram a leitura (SELECT) porque permitem à base de dados encontrar os registos sem precisar de percorrer toda a tabela.

- [x] Concluído

---

## Tarefa 10 — Diferença entre `prisma migrate dev` e `prisma db push`

**Objectivo:** Saber qual comando usar em desenvolvimento e equipa.

**Enunciado:** Explica a diferença entre `npx prisma migrate dev` e `npx prisma db push`. Qual dos dois gera histórico SQL versionado em `prisma/migrations/` para a equipa partilhar no Git?

o que geera historico para versionamento do git é npm prisma migrations --name nome_da_migraton

- [x] Concluído

---

# 🔵 Nível 3 — Desafios Avançados de Modelação (11–13)

## Tarefa 11 — Modelo de Avaliações (`Review`) com Regra Única

**Objectivo:** Aplicar restrição única composta directamente no PostgreSQL.

**Enunciado:** Modela a tabela `Review` (`id`, `rating`, `comment`, `studentId`, `courseId`, `createdAt`) e adiciona `@@unique([studentId, courseId])` para impedir avaliações duplicadas até a nível de base de dados.

- [x] Concluído

---

## Tarefa 12 — Modelação do Exercício 5.1 (E-commerce: `User`, `Category`, `Product`)

**Objectivo:** Preparar directamente o Exercício 5.1 de `exercicios/semana-05.md`.

**Enunciado:** Escreve os 3 modelos (`User`, `Category`, `Product`) com UUIDs, `@unique` no email do `User` e no nome da `Category`, e relações `1:N` (`Category -> Product` e `User -> Product`).

- [x] Concluído

---

## Tarefa 13 — Seed Inicial com Prisma (`prisma/seed.ts`)

**Objectivo:** Automatizar dados iniciais de desenvolvimento.

**Enunciado:** Cria um pequeno script TypeScript que usa `PrismaClient` para inserir 1 instrutor e 2 cursos se ainda não existirem (dica: `prisma.instructor.upsert(...)`).

- [x] Concluído

---

# 🏆 Nível 4 — Desafios Realistas (14–15)

## Tarefa 14 — Validação Completa no PostgreSQL + Prisma Studio

**Objectivo:** Testar restrições reais na base de dados.

**Enunciado:** Com o Docker + PostgreSQL ligados:

1. Aplica a migração com `npx prisma migrate dev`.
2. Abre `npx prisma studio`.
3. Tenta inserir um `Course` com um `instructorId` que não existe e regista o erro de _Foreign Key_ que o PostgreSQL devolve.

- [x] Concluído

---

## Tarefa 15 — Planeamento do `PrismaCoursesRepository`

**Objectivo:** Ligar a Semana 05 ao DIP da Semana 04.

**Enunciado:** Olha para a tua interface `ICoursesRepository` (`src/repositories/interfaces/courses.repository.interface.ts`). Nota que os seus métodos actualmente são síncronos (`Course[]`), mas o Prisma Client devolve sempre `Promise<Course[]>`. Lista os ajustes que precisaremos de fazer amanhã na interface e no `CoursesService` para ligar o PostgreSQL via `STORAGE_TYPE=prisma`!

precisamos de deixar as interface para returnar um Promise com o tipo de dados que a promise deve retornar.

no courses service devemos ligar tornar os metodos assincronos

- [x] Concluído
