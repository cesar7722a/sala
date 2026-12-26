# Aula 29 — Validação de Ponta a Ponta na Plataforma de Vídeo-Aulas

- **Data:** A definir (Semana 06)
- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Integrar schemas, middleware de validação, paginação no Prisma e contrato de erro uniforme num fluxo completo de criação e listagem de cursos e aulas, com verificação manual através de `curl`.

## 2. Objectivos de Aprendizagem

- [ ] Ligar `validateRequest` às rotas reais de `src/routes/courses.routes.ts` sem quebrar a ordem `/featured`, `/title`, `/pagination` antes de `/:id`.
- [ ] Substituir as verificações manuais de `CoursesController.create` (`src/controllers/courses.controller.ts:43-64`) por DTOs inferidos de Zod.
- [ ] Validar `PATCH /:id` com um schema de publicação explícito (bloqueando campos não autorizados).
- [ ] Verificar, com uma matriz de pedidos `curl`, os caminhos felizes e de erro (400, 404, 409, 500).
- [ ] Documentar o contrato de entradas e saídas para o consumidor Frontend.

## 3. Pré-requisitos

- Aulas 24–28.
- `src/server.ts`, `src/routes/index.ts`, `src/routes/courses.routes.ts`, `src/middlewares/adminGuard.ts` e `prisma/schema.prisma`.

## 4. Explicação dos Conceitos

### 4.1 Antes e depois no Controller

Em `src/controllers/courses.controller.ts:43-64`, a validação é manual e incompleta:

- `if (!title || typeof price !== "number" || !instructorId)` aceita `title: 123`, `price: -10`, `instructorId: "abc"` e não valida `level` nem `description`;
- a mensagem de erro afirma `instructorId (number)`, mas o modelo `Course.instructorId` é `String` (UUID) em `prisma/schema.prisma:32`;
- o `try/catch` com `next(error)` é redundante no Express 5 para handlers `async`.

Depois da Semana 6, o Controller recebe `getValidated<CreateCourseDTO>(res, "body")` e não contém nenhuma regra de parsing: apenas chama o Service e devolve `201 Created` com `Location: /api/v1/courses/<id>`.

### 4.2 Mapa completo de rotas e schemas

| Rota | Fontes validadas | Schema | Erros esperados |
| --- | --- | --- | --- |
| `GET /api/v1/courses` | `query` | `listCoursesQuerySchema` | `400` (query inválida) |
| `GET /api/v1/courses/:id` | `params` | `id: z.uuid()` | `400` (UUID), `404` (inexistente) |
| `GET /api/v1/courses/title` | `query` | `search: z.string().min(1)` | `400` |
| `GET /api/v1/courses/pagination` | `query` | `{ page, limit }` | `400` |
| `POST /api/v1/courses` | `body` | `createCourseBodySchema` | `400`, `404` (instrutor), `409` (título) |
| `PATCH /api/v1/courses/:id` | `params`, `body` | `id: z.uuid()`, `{ isPublished: z.boolean() }` | `400`, `404` |
| `DELETE /api/v1/courses/:id` | `params` | `id: z.uuid()` | `400`, `401` (`adminGuard`), `404` |
| `POST /api/v1/lessons` | `body` | `createLessonBodySchema` | `400`, `404`, `409` (`@@unique([courseId, order])`) |

### 4.3 Ordem da cadeia de middlewares

1. `express.json()` em `src/server.ts` — parse do corpo;
2. `requestLoggerAndTimer` — observabilidade;
3. Router com `validateRequest({ ... })` **por rota**, antes do Controller;
4. `routerNotFoundMiddleware` — `404` para rotas inexistentes;
5. `errorMiddleware` — tradução final de todas as excepções.

Se `validateRequest` for colocado depois do Controller, a validação nunca executa. Se for colocado globalmente antes do Router sem distinção de rotas, bloqueia `GET /health` ou exige schemas para rotas que não têm corpo.

### 4.4 Contrato de resposta de sucesso

Mantemos o envelope `{ success: true, ... }` já usado em `CoursesController.list` e `create`, para não quebrar o Frontend actual, enquanto o contrato de erro adopta `{ status, message, errors?, path, timestamp }`. O essencial é que **cada rota tenha exactamente um formato de sucesso e um de erro**, documentados em conjunto.

## 5. Como Criar do Zero (Anatomia e Esqueleto Passo a Passo)

**Passo 1: O que importar e de onde vem**

```typescript
import { z } from "zod";
import { validateRequest, getValidated } from "../middlewares/validate-request.middleware.js";
import { createCourseBodySchema, type CreateCourseDTO } from "../schemas/course.schema.js";
import { listCoursesQuerySchema, type ListCoursesQueryDTO } from "../schemas/course-query.schema.js";
```

**Passo 2: O esqueleto mínimo funcional**

```typescript
const idParamSchema = z.object({ id: z.uuid() });
const publishCourseBodySchema = z.object({ isPublished: z.boolean() }).strict();
const listCoursesQueryFilterSchema = z.object({
  search: z.string().trim().min(1).max(100),
}).strict();
```

**Passo 3: Anatomia dos parâmetros e retornos**

- `idParamSchema` é partilhado por `GET /:id`, `PATCH /:id` e `DELETE /:id`.
- `publishCourseBodySchema.strict()` impede que um pedido de publicação altere `title`, `price` ou `instructorId`.
- `getValidated<T>(res, origem)` devolve o valor já parseado, com o tipo inferido do schema.

**Passo 4: Padrão de uso comum**

```typescript
router.post(
  "/",
  validateRequest({ body: createCourseBodySchema }),
  coursesController.create,
);
```

## 6. Exemplos de Código Completos

```typescript
// src/routes/courses.routes.ts (versão validada)
import { Router } from "express";
import { z } from "zod";
import { adminGuard } from "../middlewares/adminGuard.js";
import { validateRequest } from "../middlewares/validate-request.middleware.js";
import { createCourseBodySchema } from "../schemas/course.schema.js";
import {
  listCoursesQuerySchema,
  listCoursesQueryFilterSchema,
} from "../schemas/course-query.schema.js";
import { makeCoursesController } from "../repositories/factories/courses.factory.js";

const coursesController = makeCoursesController();
const coursesRouter = Router();
const idParamSchema = z.object({ id: z.uuid() });
const publishCourseBodySchema = z.object({ isPublished: z.boolean() }).strict();

// Rotas específicas antes de /:id
coursesRouter.get("/featured", coursesController.featured);
coursesRouter.get("/title", validateRequest({ query: listCoursesQueryFilterSchema }), coursesController.findCourseByTitle);
coursesRouter.get("/pagination", validateRequest({ query: listCoursesQuerySchema }), coursesController.courseWithPaginated);
coursesRouter.get("/", validateRequest({ query: listCoursesQuerySchema }), coursesController.list);
coursesRouter.get("/:id", validateRequest({ params: idParamSchema }), coursesController.getById);

coursesRouter.post("/", validateRequest({ body: createCourseBodySchema }), coursesController.create);
coursesRouter.patch("/:id", validateRequest({ params: idParamSchema, body: publishCourseBodySchema }), coursesController.published);
coursesRouter.delete("/:id", validateRequest({ params: idParamSchema }), adminGuard, coursesController.delete);

export default coursesRouter;
```

```typescript
// src/controllers/courses.controller.ts (método create simplificado)
import { getValidated } from "../middlewares/validate-request.middleware.js";
import type { CreateCourseDTO } from "../schemas/course.schema.js";

create = async (req: Request, res: Response) => {
  const dto = getValidated<CreateCourseDTO>(res, "body");
  const newCourse = await this.coursesService.createCourse(dto);
  return res
    .status(201)
    .set("Location", `/api/v1/courses/${newCourse.id}`)
    .json({ success: true, data: newCourse });
};
```

```bash
# Matriz de verificação manual (ajustar PORT e DATABASE_URL conforme .env)
# 1. Caminho feliz → 201 Created
curl -i -X POST http://localhost:3333/api/v1/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js Backend Avançado","price":79.90,"instructorId":"5f4c1b9a-8b12-4f1e-9c7d-2a6f0e1b3c44","level":"ADVANCED"}'

# 2. Body inválido → 400 com errors por campo
curl -i -X POST http://localhost:3333/api/v1/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"ab","price":-5,"instructorId":"nao-e-uuid"}'

# 3. Mass Assignment → 400 (.strict() rejeita isPublished)
curl -i -X POST http://localhost:3333/api/v1/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Curso Teste","price":10,"instructorId":"5f4c1b9a-8b12-4f1e-9c7d-2a6f0e1b3c44","isPublished":true}'

# 4. Query inválida → 400 (limit acima do máximo)
curl -i "http://localhost:3333/api/v1/courses?page=0&limit=500"

# 5. OrderBy não permitido → 400 (enum fechado)
curl -i "http://localhost:3333/api/v1/courses?sortBy=email&sortOrder=asc"

# 6. UUID malformado → 400; UUID válido inexistente → 404
curl -i http://localhost:3333/api/v1/courses/abc
curl -i http://localhost:3333/api/v1/courses/5f4c1b9a-8b12-4f1e-9c7d-2a6f0e1b3c44

# 7. PATCH com campo não autorizado → 400
curl -i -X PATCH http://localhost:3333/api/v1/courses/5f4c1b9a-8b12-4f1e-9c7d-2a6f0e1b3c44 \
  -H "Content-Type: application/json" \
  -d '{"price":0.01}'
```

## 7. Análise do Funcionamento

- O `Location` header no `201` segue a semântica HTTP (Semana 03) e permite ao cliente descobrir o URI do recurso criado sem construir a URL manualmente.
- `adminGuard` continua **depois** de `validateRequest({ params })` no `DELETE`: um ID malformado dá `400` antes de exigir credenciais, enquanto um ID válido sem permissão dá `401`/`403` (nas Semanas 07–08 o guard passará a verificar JWT e papéis em vez do cabeçalho fixo actual).
- Repara que `PATCH /:id` usa `publishCourseBodySchema` em vez de `createCourseBodySchema.partial()`: publicar um curso é uma operação distinta, com permissões próprias. Reutilizar `.partial()` aqui permitiria alterar `price` sem validação de autorização.
- O `.strict()` nos schemas de escrita é a primeira linha de defesa contra Mass Assignment; a segunda é o Service construir explicitamente os dados para o Prisma, e a terceira será o RBAC das Semanas 07–08.

## 8. Exercícios Práticos Guiados (com Scaffolding)

1. **Exercício 1 (fixação):** Aplica `validateRequest` a `POST /api/v1/lessons` usando `createLessonBodySchema` da Aula 25 e confirma que `durationSeconds: 30` é rejeitado com `400`.
2. **Exercício 2 (caso de borda):** Liga `listCoursesQueryFilterSchema` (definida no Passo 2) à rota `GET /title` e verifica que `?search=` devolve `400` com `errors["query.search"]`.

## 9. Desafio Individual

Documenta num pequeno quadro Markdown (na tua `anotacoes/semana-06/README.md`, secção de dúvidas/conclusões) o contrato de `POST /api/v1/courses`: campos obrigatórios, opcionais, limites, códigos de erro e exemplos de pedido/resposta, como se fosses entregar a spec ao colega Frontend.

## 10. Aplicação no Projecto da Empresa

- Aplica a matriz `curl` desta aula à API em execução (`npm run server`) e regista em `integracao-empresa/funcionalidades.md` as melhorias de validação introduzidas, seguindo o modelo do Registo 1.
- *(Não registar tokens, credenciais nem código confidencial da empresa neste repositório.)*

## 11. Dúvidas e Dificuldades

- **Dúvida:**
- **Esclarecimento:**

## 12. O que Aprendi

- [ ] Validação por rota, antes do Controller, depois de `express.json()`.
- [ ] Rotas específicas declaradas antes de `/:id`.
- [ ] DTO inferido de Zod substitui verificações manuais no Controller.
- [ ] `.strict()` + DTO explícito + autorização = defesa em camadas contra Mass Assignment.

## 13. Critérios de Conclusão

- [ ] Todos os exemplos de código foram executados e compreendidos.
- [ ] Os exercícios práticos e o desafio individual foram concluídos.
- [ ] Os conceitos foram documentados de forma clara.
