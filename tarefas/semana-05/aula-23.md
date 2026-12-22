# Tarefas Diárias — Aula 23: Prisma Client, Consultas Relacionais e Repositório

- **Data:** 2026-12-15
- **Módulo:** Semana 05 — PostgreSQL & Prisma ORM
- **Objectivo:** Praticar CRUD com Prisma Client, `where`, `select`, `include`, paginação (`skip`/`take`) e implementação de `PrismaRepository`.

---

# 🟢 Nível 1 — Operações CRUD Básicas (1–5)

## Tarefa 01 — Instância Singleton do `PrismaClient`

Cria `src/lib/prisma.ts` usando `@prisma/adapter-pg` e `PrismaClient` de `../generated/prisma/client.js`.

- [x] Concluído

## Tarefa 02 — Criar um Instrutor (`prisma.instructor.create`)

Cria um script rápido que insere um `Instructor` (`name`, `email`) e imprime o `id` UUID gerado. _(Não te esqueças de `await prisma.$disconnect()` no fim do script!)_

- [x] Concluído

## Tarefa 03 — Listar Cursos Publicados (`findMany` + `where`)

Lista apenas os cursos com `isPublished: true`, ordenados do mais recente para o mais antigo (`orderBy: { createdAt: "desc" }`).

- [ ] Concluído

## Tarefa 04 — Busca Única (`findUnique`)

Implementa uma função que recebe um `id` e usa `prisma.course.findUnique({ where: { id } })`.

- [x] Concluído

## Tarefa 05 — Actualizar e Eliminar (`update` e `delete`)

Publica um curso alterando `isPublished` para `true` com `prisma.course.update(...)` e remove um registo de teste com `prisma.course.delete(...)`.

- [x] Concluído

---

# 🟡 Nível 2 — `select`, `include` e Prevenção N+1 (6–10)

## Tarefa 06 — Projecção Segura com `select`

Lista todos os `Instructor` devolvendo **apenas** `id` e `name`, escondendo o `email`.

- [x] Concluído

## Tarefa 07 — Incluir Relações (`include`)

Lista os cursos incluindo todas as suas `lessons` ordenadas por `order: "asc"`.

- [x] Concluído

## Tarefa 08 — Combinar `include` + `select` (N+1 Zero)

Lista cursos incluindo `instructor: { select: { name: true } }` e `_count: { select: { lessons: true } }` numa única chamada.

- [x] Concluído

## Tarefa 09 — Paginação no SQL (`skip` e `take`)

Implementa paginação real na base de dados calculando `skip = (page - 1) * limit` e `take = limit`, usando `Promise.all([prisma.course.findMany(...), prisma.course.count(...)])`.

- [x] Concluído

## Tarefa 10 — Filtro Textual Case-Insensitive

Filtra cursos cujo título contém uma palavra-chave usando `where: { title: { contains: search, mode: "insensitive" } }`.

- [x] Concluído

---

# 🔵 Nível 3 — Integração DIP (11–13)

## Tarefa 11 — Repositório do Exercício 5.2 (`PrismaProductsRepository`)

Implementa `PrismaProductsRepository` com o método `listByCategory(categoryId: string)` trazendo `category: { select: { nome: true } }` e `user: { select: { nome: true } }` (sem expor `email`).

- [x] Concluído

## Tarefa 12 — `PrismaCoursesRepository`

Implementa `ICoursesRepository` ligando os métodos `findAll`, `findById`, `findByTitle`, `create` e `delete` ao PostgreSQL via `prisma`.

- [x] Concluído

## Tarefa 13 — Ligar na Factory (`STORAGE_TYPE=prisma`)

Adiciona a opção `"prisma"` em `makeCoursesController()`.

- [x] Concluído

---

# 🏆 Nível 4 — Desafios Realistas (14–15)

## Tarefa 14 — Tratamento de Erros do Prisma (`P2002` e `P2025`)

Captura o código `P2002` (violação de `@unique`) e converte em `ConflictError` (`409`), e `P2025` (registo não encontrado) em `NotFoundError` (`404`).

' if (err instanceof Prisma.PrismaClientKnownRequestError) {
if (err.code === "P2002") {
res.status(409).json({
status: "error",
message: "Já existe um registo com esses dados.",
});
return;
}

    if (err.code === "P2025") {
      res.status(404).json({
        status: "error",
        message: "Recurso não encontrado.",
      });
      return;
    }

}'

- [x] Concluído

## Tarefa 15 — Teste End-to-End com PostgreSQL Real

Arranca o servidor com `STORAGE_TYPE=prisma`, cria um curso via `POST`, reinicia o servidor e confirma no `GET` e no `prisma studio` que o dado veio do PostgreSQL.

- [x] Concluído
