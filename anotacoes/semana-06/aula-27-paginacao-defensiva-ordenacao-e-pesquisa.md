# Aula 27 — Paginação Defensiva, Ordenação Segura e Pesquisa com Prisma 7

- **Data:** A definir (Semana 06)
- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Levar a validação até à camada de dados: converter `req.query` num contrato seguro de paginação, pesquisa e ordenação, e executá-lo no PostgreSQL via Prisma 7 em vez de carregar a tabela inteira para a memória.

## 2. Objectivos de Aprendizagem

- [ ] Distinguir paginação por *offset* (`page`/`limit`) de paginação por *cursor* e saber quando cada uma é adequada.
- [ ] Aplicar limites defensivos (`limit <= 20`) e valores padrão antes de calcular `skip`/`take`.
- [ ] Construir `orderBy` a partir de um enum fechado, nunca de uma string arbitrária do cliente.
- [ ] Executar pesquisa parcial case-insensitive com `contains` + `mode: "insensitive"` e filtros sobre `Decimal` no Prisma 7.
- [ ] Identificar e corrigir o padrão `findAll()` + filtro/slice em memória presente em `src/services/courses.service.ts:39-57`.

## 3. Pré-requisitos

- Aula 25: `listCoursesQuerySchema`, `z.coerce`, `.superRefine()`, enums de ordenação.
- Aula 26: `validateRequest` e `getValidated`.
- Semana 05: `PrismaClient` com `@prisma/adapter-pg` (`src/lib/prisma.ts`), `findMany`, `count`, `select`/`include`.

## 4. Explicação dos Conceitos

### 4.1 Paginação por offset

| Parâmetro | Significado | Cálculo |
| --- | --- | --- |
| `page` | página actual (1-based) | validada: `int`, `min(1)` |
| `limit` | itens por página | validada: `int`, `min(1)`, `max(20)` |
| `skip` | registos a saltar | `(page - 1) * limit` |
| `take` | registos a devolver | `limit` |
| `totalItems` | total de registos que satisfazem `where` | `prisma.course.count({ where })` |
| `totalPages` | número de páginas | `Math.ceil(totalItems / limit)` |

A resposta deve devolver sempre os metadados (`page`, `limit`, `totalItems`, `totalPages`) além de `data`, tal como `PaginatedResult<T>` em `src/types/paginated.types.ts`.

**Limitação:** em tabelas muito grandes, `OFFSET` obriga o PostgreSQL a percorrer e descartar todos os registos anteriores. Além disso, se forem inseridos registos entre duas páginas, o mesmo item pode aparecer duplicado ou ser omitido.

### 4.2 Paginação por cursor

Em vez de `page`, o cliente envia um `cursor` (normalmente o `id` ou uma chave composta `createdAt, id`) e `take`. O Prisma usa `cursor`, `skip: 1` e `orderBy` determinístico (com desempate por `id`) para retomar exactamente após o último item visto:

```typescript
const rows = await prisma.course.findMany({
  take: limit + 1, // um extra para saber se existe página seguinte
  ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  orderBy: [{ createdAt: "desc" }, { id: "desc" }],
});
const hasNextPage = rows.length > limit;
const data = hasNextPage ? rows.slice(0, limit) : rows;
```

Vantagens: estável perante inserções e sem custo linear com o offset. Desvantagens: não permite saltar directamente para "página 7" nem dar `totalPages` sem `count()`. Para a Plataforma de Vídeo-Aulas, offset com limites defensivos é suficiente no início; o catálogo de milhares de cursos (`src/seed.ts`) é o momento para considerar cursor.

### 4.3 Ordenação segura por allowlist

Nunca interpoles `req.query.sortBy` directamente em `orderBy`:

```typescript
// ❌ perigoso: aceita qualquer chave e qualquer direcção
orderBy: { [String(req.query.sortBy)]: String(req.query.sortOrder) }

// ✅ seguro: valores validados por z.enum e mapeados explicitamente
const orderBy = { [query.sortBy]: query.sortOrder };
```

O `z.enum(["createdAt", "title", "price"])` da Aula 25 garante que só colunas declaradas no contrato chegam ao Prisma; o tipo `Prisma.CourseOrderByWithRelationInput` confirma em compilação que a chave existe no modelo.

### 4.4 Pesquisa e comparações com `Decimal`

- `contains` com `mode: "insensitive"` gera `ILIKE` no PostgreSQL (case-insensitive).
- `Course.price` é `Decimal(10, 2)`; o Prisma aceita `number` ou `string` em comparações (`gte`, `lte`), mas valores validados pelo Zod (`finite().nonnegative()`) evitam `NaN` e `Infinity` na query.
- **N+1 e sobre-carga:** usar `select` para devolver só o necessário e `include` apenas quando a resposta precisa de `instructor`; nunca listar cursos com `include: { lessons: true }` se o cliente só mostra títulos.

## 5. Como Criar do Zero (Anatomia e Esqueleto Passo a Passo)

**Passo 1: O que importar e de onde vem**

```typescript
import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { ListCoursesQueryDTO } from "../schemas/course-query.schema.js";
```

**Passo 2: O esqueleto mínimo funcional**

```typescript
const where: Prisma.CourseWhereInput = {};
const skip = (query.page - 1) * query.limit;
const [data, totalItems] = await Promise.all([
  prisma.course.findMany({ where, skip, take: query.limit }),
  prisma.course.count({ where }),
]);
```

**Passo 3: Anatomia dos parâmetros e retornos**

- `Promise.all` executa `findMany` e `count` em paralelo sobre o mesmo `where`, evitando duas viagens sequenciais à base de dados.
- `skip` e `take` são números inteiros já validados; não há `Math.min`/`Math.max` espalhados pelo Service.
- `where` é tipado como `Prisma.CourseWhereInput`, pelo que o compilador rejeita colunas inexistentes.

**Passo 4: Padrão de uso comum**

```typescript
export interface PaginatedResult<T> {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  data: T[];
}
```

## 6. Exemplos de Código Completos

```typescript
// src/repositories/prisma/courses.prisma.repository.ts (método de listagem)
import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import type { ListCoursesQueryDTO } from "../../schemas/course-query.schema.js";

export async function listCoursesPaginated(query: ListCoursesQueryDTO) {
  const where: Prisma.CourseWhereInput = {
    ...(query.search && {
      title: { contains: query.search, mode: "insensitive" },
    }),
    ...(query.level && { level: query.level }),
    ...((query.minPrice !== undefined || query.maxPrice !== undefined) && {
      price: {
        ...(query.minPrice !== undefined && { gte: query.minPrice }),
        ...(query.maxPrice !== undefined && { lte: query.maxPrice }),
      },
    }),
  };

  const orderBy: Prisma.CourseOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const skip = (query.page - 1) * query.limit;

  const [data, totalItems] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        level: true,
        isPublished: true,
        instructor: { select: { id: true, name: true } },
      },
    }),
    prisma.course.count({ where }),
  ]);

  return {
    page: query.page,
    limit: query.limit,
    totalItems,
    totalPages: Math.ceil(totalItems / query.limit),
    data,
  };
}
```

```typescript
// Contrato de resposta esperado (GET /api/v1/courses?page=2&limit=10&sortBy=price&sortOrder=asc)
{
  "page": 2,
  "limit": 10,
  "totalItems": 3000,
  "totalPages": 300,
  "data": [
    {
      "id": "...",
      "title": "Node.js: Streams e Buffers",
      "price": "29.90",
      "level": "INTERMEDIATE",
      "isPublished": true,
      "instructor": { "id": "...", "name": "..." }
    }
  ]
}
```

## 7. Análise do Funcionamento

- O `where` é montado por composição condicional (`...(condição && { ... })`): só inclui filtros realmente enviados, mantendo o SQL enxuto e indexável.
- `select` com `instructor: { select: { id, name } }` evita o N+1 e não expõe `email` nem timestamps do instrutor; `price` vem do Prisma como `Prisma.Decimal` e serializa como string JSON (`"29.90"`), preservando exactidão decimal.
- `Promise.all` reduz a latência total ao máximo das duas consultas em vez da soma delas.
- Comparação com `src/services/courses.service.ts:39-57`: o código actual chama `findAll()` (carrega a tabela toda) e aplica `.filter()` + `.slice()` em memória. Com 3000 cursos (`src/seed.ts`), cada página transfere 3000 linhas do PostgreSQL para o Node.js. A versão acima empurra filtro, ordenação e paginação para o PostgreSQL, onde há índices (`@@index([instructorId])`, `@@unique([title])`).
- **Ordenação determinística:** ao ordenar por `title` ou `price` (valores que podem repetir), adicionar `id` como desempate (`orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }]`) garante paginação estável.

## 8. Exercícios Práticos Guiados (com Scaffolding)

1. **Exercício 1 (fixação):** Calcula `skip` e `take` para `page=4, limit=10` e escreve o `where` correspondente a `search="node"` com pesquisa case-insensitive.
2. **Exercício 2 (caso de borda):** Adiciona `id: "asc"` como desempate ao `orderBy` e explica o que acontece quando dois cursos têm o mesmo preço e o cliente pede `page=2`.

## 9. Desafio Individual

Implementa uma variante de paginação por cursor para `Lesson` ordenada por `[{ order: "asc" }, { id: "asc" }]`, usando `take: limit + 1` e devolvendo `{ data, nextCursor, hasNextPage }`. Testa a estabilidade inserindo uma nova aula entre a primeira e a segunda página.

## 10. Aplicação no Projecto da Empresa

- Compara `findCourseWidhPagination` em `src/repositories/prisma/courses.prisma.repository.ts` com o método desta aula: qual usa `skip`/`take` no SQL e qual filtra em memória?
- Verifica `@@unique([courseId, order])` em `prisma/schema.prisma:55`: por que razão esta restrição é importante para uma ordenação determinística de aulas?

## 11. Dúvidas e Dificuldades

- **Dúvida:**
- **Esclarecimento:**

## 12. O que Aprendi

- [ ] `skip = (page - 1) * limit` e `take = limit`, sempre com limites validados.
- [ ] `orderBy` construído a partir de enum fechado + desempate por `id`.
- [ ] `findMany` e `count` em paralelo com o mesmo `where`.
- [ ] Cursor é estável perante inserções; offset permite saltar a páginas arbitrárias.

## 13. Critérios de Conclusão

- [ ] Todos os exemplos de código foram executados e compreendidos.
- [ ] Os exercícios práticos e o desafio individual foram concluídos.
- [ ] Os conceitos foram documentados de forma clara.
