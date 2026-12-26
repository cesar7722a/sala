# Exercícios — Semana 06: Validação de Dados e Tratamento Consistente de Erros

> **Nota metodológica:** este caderno não contém soluções expostas (`exercicios/README.md:10`). Cola a tua implementação nos blocos reservados e regista as dificuldades para a revisão da aula seguinte.
>
> **Ambiente:** dependência `zod` instalada; Express 5, TypeScript estrito, Prisma 7 (`@prisma/adapter-pg`) e domínio da Plataforma de Vídeo-Aulas (`prisma/schema.prisma`).

---

## Exercício 6.1: Schemas de Criação e Inferência Estrita com Zod (Básico)

### Enunciado

Modela, em `src/schemas/instructor.schema.ts`, um schema `createInstructorBodySchema` para o registo de um novo `Instructor` da Plataforma de Vídeo-Aulas. O schema deve validar `name` (string aparada, entre 3 e 80 caracteres), `email` (formato de e-mail válido, normalizado para minúsculas) e `bio` (texto opcional, máximo 500 caracteres). Rejeita chaves não declaradas e infere o tipo TypeScript `CreateInstructorDTO` com `z.infer`.

### Objectivo

Dominar primitivos do Zod, `.trim()`, `.toLowerCase()`, `.optional()`, `.strict()` e inferência estática de DTOs.

### Conceitos Envolvidos

- `z.object()`, `z.string()`, `.min()`, `.max()`, `.optional()`, `.strict()`.
- Mensagens de erro personalizadas em português.
- `z.infer<typeof schema>` como única fonte de verdade do DTO.
- `safeParse()` e leitura de `error.issues`.

### Requisitos

1. Criar `createInstructorBodySchema` com mensagens amigáveis em português para cada violação.
2. Inferir `export type CreateInstructorDTO = z.infer<typeof createInstructorBodySchema>`.
3. Testar `safeParse()` com: (a) dados válidos, (b) `name` com menos de 3 caracteres após `.trim()`, (c) `email` malformado, (d) campo extra `isAdmin: true`.

### Critérios de Avaliação

- [ ] O DTO inferido não permite campos inexistentes no schema.
- [ ] `"  Ana  "` é aceite e entregue como `"Ana"`.
- [ ] `isAdmin: true` é rejeitado (ou removido, se optares por *strip* em vez de `.strict()`), justificando a escolha.
- [ ] Nenhum erro é lançado de forma não controlada: todos os testes usam `safeParse()`.

### Espaço para Solução e Observações

```typescript
// Cola a tua solução aqui
```

**Observações e Aprendizados:**

---

## Exercício 6.2: Middleware Reutilizável de Validação para Express 5 (Intermédio)

### Enunciado

Desenvolve um middleware genérico de alta ordem `validateRequest({ body?, query?, params? })` para a API da Plataforma de Vídeo-Aulas. Deve validar simultaneamente as fontes configuradas, guardar os dados parseados em `res.locals.validated` (sem reatribuir `req.query`, que é um *getter* no Express 5), expor um accessor tipado `getValidated<T>(res, source)` e encaminhar todos os erros de uma só vez para o middleware global através de `ValidationError extends AppError`.

Aplica o middleware a `POST /api/v1/courses` (validando `body` com `createCourseBodySchema`) e a `GET /api/v1/courses` (validando `query` com `listCoursesQuerySchema`).

### Objectivo

Centralizar a validação em todas as rotas da aplicação sem duplicar `safeParse` nos Controllers e sem quebrar a tipagem no Express 5.

### Conceitos Envolvidos

- *Higher-Order Functions* no Express: `validateRequest(schemas) => (req, res, next) => ...`.
- `ZodError.issues` e construção de `FieldErrorMap` com prefixo da fonte (`body.`, `query.`, `params.`).
- `res.locals` como canal de dados validados; `req.query` não é reatribuível no Express 5.
- Ordem da cadeia: `express.json()` → `validateRequest` → Controller.

### Requisitos

1. Criar `src/errors/ValidationError.ts` e `src/middlewares/validate-request.middleware.ts`.
2. Num único pedido com `body` e `query` inválidos, devolver todas as falhas acumuladas no mapa `errors`.
3. Substituir as verificações manuais em `CoursesController.create` (`src/controllers/courses.controller.ts:43-64`) por `getValidated<CreateCourseDTO>(res, "body")`.
4. Confirmar que `req.query` original permanece inalterado após a coerção de `page`/`limit`.

### Critérios de Avaliação

- [ ] Rota só executa o Controller quando todas as fontes configuradas são válidas.
- [ ] Formatação consistente: `errors` com chave prefixada pela origem e lista de mensagens.
- [ ] O Controller não faz `Number(...)`, `String(...)` nem `parse` de dados recebidos.
- [ ] Rotas específicas (`/featured`, `/title`, `/pagination`) continuam declaradas antes de `/:id`.

### Espaço para Solução e Observações

```typescript
// Cola a tua solução aqui
```

**Observações e Aprendizados:**

---

## Exercício 6.3: Paginação, Ordenação Segura e Contrato de Erro Uniforme (Avançado)

### Enunciado

Completa o fluxo de listagem `GET /api/v1/courses` de forma defensiva e integra o tratamento de erros:

1. Usando `listCoursesQuerySchema` (Aula 25), constrói o `where`, o `orderBy` por allowlist com desempate por `id` e a paginação `skip`/`take` no repositório Prisma, executando `findMany` e `count` em paralelo.
2. Estende `src/middlewares/error.middleware.ts` para responder de forma uniforme a `ValidationError`, `ZodError`, `AppError`, `Prisma.PrismaClientKnownRequestError` (`P2002`, `P2025`, `P2003`) e erros inesperados (`500`), incluindo `path` e `timestamp` e **sem expor stack traces**.
3. Verifica com `curl` os cenários: `200` com `page=2&limit=10&sortBy=price&sortOrder=asc`, `400` com `limit=500`, `400` com `sortBy=email`, `400` com `minPrice=100&maxPrice=50`, `400` com `isPublished=true` em `POST`, `404` para UUID inexistente e `409` para título duplicado.

### Objectivo

Ligar validação, consulta eficiente no PostgreSQL e contrato de erro único, eliminando o filtro/slice em memória de `CoursesService.listCourses` (`src/services/courses.service.ts:39-57`).

### Conceitos Envolvidos

- `Prisma.CourseWhereInput`, `Prisma.CourseOrderByWithRelationInput`, `contains` + `mode: "insensitive"`.
- `skip = (page - 1) * limit`, `take = limit`, `Promise.all([findMany, count])`.
- `err: unknown` e *type guards* com `instanceof`; hierarquia `ValidationError → ZodError → AppError → Prisma → 500`.
- Mass Assignment: `.strict()` + DTO explícito no `create`.

### Requisitos

1. Nenhuma chamada a `findAll()` seguida de `.filter()`/`.slice()` na listagem paginada de cursos.
2. `orderBy` aceita apenas `createdAt`, `title` ou `price` e `asc`/`desc`, com `id: "asc"` como desempate.
3. Todas as respostas de erro partilham o mesmo envelope `{ status, message, errors?, path, timestamp }`.
4. Regista os resultados da matriz `curl` nas tuas observações, incluindo código HTTP e corpo resumido.

### Critérios de Avaliação

- [ ] `?sortBy=email` e `?limit=500` são bloqueados com `400` antes de chegar ao Prisma.
- [ ] `minPrice > maxPrice` produz erro no campo `query.maxPrice`.
- [ ] Nenhuma resposta `500` contém `stack`, SQL ou caminhos do servidor.
- [ ] `POST` com campo extra `isPublished` não consegue publicar um curso.

### Espaço para Solução e Observações

```typescript
// Cola a tua solução aqui
```

**Observações e Aprendizados:**
