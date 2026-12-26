# Tarefas Diárias — Aula 27: Paginação Defensiva, Ordenação Segura e Pesquisa

- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Objectivo:** Empurrar filtro, ordenação e paginação para o PostgreSQL via Prisma 7.
- **Regra:** marca `[x]` apenas depois de executares o código e verificado o resultado.

---

# 🟢 Nível 1 — Fundamentos (1–5)

## Tarefa 01 — Calcular `skip` e `take`

**Objectivo:** Dominar a aritmética da paginação por offset.

**Enunciado:** Para `page = 3` e `limit = 10`, calcula `skip` e `take` e escreve a chamada equivalente a `prisma.course.findMany`.

- [ ] Concluído

## Tarefa 02 — Calcular `totalPages`

**Objectivo:** Completar os metadados da resposta.

**Enunciado:** Com `totalItems = 53` e `limit = 10`, calcula `totalPages` e explica por que se usa `Math.ceil`.

- [ ] Concluído

## Tarefa 03 — Pesquisa case-insensitive

**Objectivo:** Escrever o `where` de pesquisa parcial.

**Enunciado:** Escreve o `Prisma.CourseWhereInput` para `search = "node"` com `contains` e `mode: "insensitive"`.

- [ ] Concluído

## Tarefa 04 — Filtro sobre `Decimal`

**Objectivo:** Validar intervalo de preços no SQL.

**Enunciado:** Escreve o `where` para `minPrice = 20` e `maxPrice = 100` sobre `Course.price` (`Decimal(10, 2)`).

- [ ] Concluído

## Tarefa 05 — Limite máximo de `limit`

**Objectivo:** Justificar um limite defensivo.

**Enunciado:** Explica o que pode acontecer a um servidor se `limit` não tiver `.max(20)` e um cliente pedir `?limit=1000000`.

- [ ] Concluído

---

# 🟡 Nível 2 — Aplicação (6–10)

## Tarefa 06 — Montar `orderBy` a partir do enum

**Objectivo:** Traduzir o contrato validado para o Prisma.

**Enunciado:** Com `query.sortBy = "price"` e `query.sortOrder = "asc"`, escreve o objecto `Prisma.CourseOrderByWithRelationInput` resultante e justifica o uso de enum fechado.

- [ ] Concluído

## Tarefa 07 — `findMany` e `count` em paralelo

**Objectivo:** Reduzir latência sem duplicar filtros.

**Enunciado:** Reescreve `const [data, totalItems] = await Promise.all([...])` partilhando o mesmo objecto `where` entre `findMany` e `count`.

- [ ] Concluído

## Tarefa 08 — Desempate determinístico

**Objectivo:** Evitar itens repetidos entre páginas.

**Enunciado:** Adiciona `{ id: "asc" }` como segundo critério de `orderBy` e explica o problema que resolve quando dois cursos têm o mesmo preço.

- [ ] Concluído

## Tarefa 09 — Comparar memória vs SQL

**Objectivo:** Medir o impacto de `findAll()`.

**Enunciado:** Compara `src/services/courses.service.ts:39-57` com `skip`/`take` no SQL, indicando quantas linhas são transferidas do PostgreSQL para o Node.js em cada abordagem com 3000 cursos (`src/seed.ts`).

- [ ] Concluído

## Tarefa 10 — Projecção com `select`

**Objectivo:** Evitar N+1 e fuga de campos.

**Enunciado:** Escreve um `select` para listar cursos com apenas `id`, `title`, `price` e `instructor: { select: { id: true, name: true } }`, indicando que campos de `Instructor` ficam de fora.

- [ ] Concluído

---

# 🔴 Nível 3 — Contexto Corporativo (11–15)

## Tarefa 11 — Repositório de listagem paginada

**Objectivo:** Integrar o contrato validado na camada de dados.

**Enunciado:** Implementa `listCoursesPaginated(query: ListCoursesQueryDTO)` no repositório Prisma, devolvendo `{ page, limit, totalItems, totalPages, data }`.

- [ ] Concluído

## Tarefa 12 — Paginação por cursor em `Lesson`

**Objectivo:** Conhecer a alternativa estável.

**Enunciado:** Escreve a consulta `findMany` com `cursor: { id: cursor }`, `skip: 1`, `take: limit + 1` e `orderBy: [{ order: "asc" }, { id: "asc" }]`, e calcula `hasNextPage` e `nextCursor`.

- [ ] Concluído

## Tarefa 13 — Schema de filtro por título

**Objectivo:** Validar `GET /api/v1/courses/title`.

**Enunciado:** Cria `listCoursesQueryFilterSchema` com `search` obrigatório (1–100 caracteres) e `.strict()`, e verifica que `?search=` devolve `400`.

- [ ] Concluído

## Tarefa 14 — Índices e performance

**Objectivo:** Relacionar schema e consultas.

**Enunciado:** Explica o papel de `@@index([instructorId])` e `@@unique([title])` (`prisma/schema.prisma:29,41`) nas consultas de listagem e pesquisa.

- [ ] Concluído

## Tarefa 15 — Serialização de `Prisma.Decimal`

**Objectivo:** Antecipar o contrato JSON consumido pelo Frontend.

**Enunciado:** Verifica o tipo de `price` na resposta de `GET /api/v1/courses` e explica por que o Prisma serializa `Decimal` como string (ex.: `"29.90"`) e o que o Frontend deve fazer para a formatar.

- [ ] Concluído
