# Aula 26 — Middleware Reutilizável de Validação no Express 5

- **Data:** A definir (Semana 06)
- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Construir um middleware de alta ordem `validateRequest({ body?, query?, params? })` que valida qualquer combinação de fontes da requisição, expõe dados tipados ao Controller e encaminha falhas para o middleware global de erros.

## 2. Objectivos de Aprendizagem

- [ ] Implementar um middleware de alta ordem reutilizável em Express 5.
- [ ] Explicar por que razão `req.query` **não deve ser reatribuído** no Express 5 e usar `res.locals` como canal tipado.
- [ ] Criar uma classe `ValidationError` que transporta o mapa de erros por campo.
- [ ] Posicionar correctamente o middleware na cadeia de uma rota (`express.json()` → validação → controller).
- [ ] Confirmar que dados inválidos nunca chegam ao Service.

## 3. Pré-requisitos

- Aulas 24–25: `safeParse()`, `z.infer`, coerção e `.strict()`.
- Middlewares de aplicação/rota e ordem de declaração (Semana 03, `anotacoes/semana-03/aula-15-express-router-e-modularizacao.md`).
- Hierarquia `AppError` e middleware global de erros (Semana 04, `src/errors/AppError.ts`, `src/middlewares/error.middleware.ts`).

## 4. Explicação dos Conceitos

### 4.1 Forma geral de um middleware de validação

Um *middleware de alta ordem* é uma função que recebe configuração e devolve um handler Express:

```typescript
validateRequest({ body: schemaA, query: schemaB })
  ──► (req, res, next) => { ... }
```

Aplicado a uma rota, executa **antes** do Controller. Se todas as validações passarem, chama `next()`; caso contrário, chama `next(erro)` e o Express 5 encaminha esse erro directamente para o middleware global de 4 argumentos.

> **Express 5 e async:** desde a versão 5, promessas rejeitadas em handlers `async` são encaminhadas automaticamente ao middleware de erros. Já não é necessário o wrapper `safeAsync` da Semana 02 para rotas assíncronas — mas continua a ser útil em scripts fora do Express.

### 4.2 A armadilha de `req.query` no Express 5

No Express 4 era comum fazer `req.query = parsed.data`. No **Express 5**, `req.query` é um *getter* sem *setter*: a atribuição falha silenciosamente (em modo estrito) ou lança erro, e o valor original permanece inalterado.

Soluções correctas:

1. Guardar o resultado validado em `res.locals.validated` (floata durante todo o ciclo `req → res`);
2. Ou declarar uma propriedade própria, por exemplo `req.validated`, via *module augmentation* de `Express.Request`.

Nesta formação usamos `res.locals.validated` com um accessor genérico tipado, porque não depende de alterar os tipos globais do Express e mantém a fronteira de validação explícita.

### 4.3 O mapa de erros

Para cada `issue` de `ZodError` produzimos uma entrada `caminho → mensagens`:

```typescript
{
  "body.title": ["O título deve ter pelo menos 3 caracteres."],
  "query.limit": ["Número esperado, recebido texto"]
}
```

Prefixar com a origem (`body`, `query`, `params`) elimina ambiguidade quando o mesmo nome existe em duas fontes (ex.: `id` em `params` e `courseId` em `body`).

### 4.4 Status 400 ou 422?

`400 Bad Request` é aceite para qualquer dado malformado e é o estado usado no contrato actual da formação (`cronograma.md:122`, `exercicios/semana-06.md`). `422 Unprocessable Content` distingue *sintaxe válida, semântica inválida* (ex.: `minPrice > maxPrice`) e é uma escolha legítima se o contrato da equipa a adoptar. O importante é **um único critério em toda a API**, documentado no contrato de erro.

## 5. Como Criar do Zero (Anatomia e Esqueleto Passo a Passo)

**Passo 1: O que importar e de onde vem**

```typescript
import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ValidationError } from "../errors/ValidationError.js";
```

**Passo 2: O esqueleto mínimo funcional**

```typescript
export function validateRequest(schemas: {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}): RequestHandler {
  return (req, res, next) => {
    // validar cada fonte e acumular issues
    next();
  };
}
```

**Passo 3: Anatomia dos parâmetros e retornos**

- `ZodType` (sem parâmetro genérico) permite aceitar schemas com tipos de entrada/saída diferentes, como os que usam `.transform()` ou `z.coerce`.
- O retorno é `RequestHandler`, o que garante compatibilidade com `router.post(..., handler)`.
- `res.locals` é `Record<string, any>` no Express; por isso o accessor `getValidated<T>()` faz o *cast* num único ponto controlado.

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
// src/errors/ValidationError.ts
import { AppError } from "./AppError.js";

export type FieldErrorMap = Record<string, string[]>;

export class ValidationError extends AppError {
  public readonly errors: FieldErrorMap;

  constructor(errors: FieldErrorMap, message = "Erro de validação nos dados enviados") {
    super(message, 400);
    this.errors = errors;
  }
}
```

```typescript
// src/middlewares/validate-request.middleware.ts
import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ValidationError, type FieldErrorMap } from "../errors/ValidationError.js";

type Sources = "body" | "query" | "params";

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export function validateRequest(schemas: ValidationSchemas): RequestHandler {
  return (req, res, next) => {
    const errors: FieldErrorMap = {};
    const validated: Partial<Record<Sources, unknown>> = {};

    for (const source of ["body", "query", "params"] as const) {
      const schema = schemas[source];
      if (!schema) continue;

      const result = schema.safeParse(req[source]);
      if (result.success) {
        validated[source] = result.data;
      } else {
        for (const issue of result.error.issues) {
          const field = issue.path.length
            ? `${source}.${issue.path.join(".")}`
            : source;
          (errors[field] ??= []).push(issue.message);
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      next(new ValidationError(errors));
      return;
    }

    res.locals.validated = validated;
    next();
  };
}

export function getValidated<T>(
  res: Parameters<RequestHandler>[1],
  source: Sources,
): T {
  return res.locals.validated?.[source] as T;
}
```

```typescript
// src/routes/courses.routes.ts (fragmento; rotas já existentes omitidas)
import { Router } from "express";
import { validateRequest, getValidated } from "../middlewares/validate-request.middleware.js";
import { createCourseBodySchema, type CreateCourseDTO } from "../schemas/course.schema.js";
import { listCoursesQuerySchema, type ListCoursesQueryDTO } from "../schemas/course-query.schema.js";

const router = Router();

router.get("/", validateRequest({ query: listCoursesQuerySchema }), (req, res, next) => {
  const query = getValidated<ListCoursesQueryDTO>(res, "query");
  // query.page e query.limit já são numbers validados
  next();
});

router.post("/", validateRequest({ body: createCourseBodySchema }), (req, res, next) => {
  const dto = getValidated<CreateCourseDTO>(res, "body");
  // dto.title, dto.price e dto.instructorId são seguros para o Service
  next();
});

export default router;
```

## 7. Análise do Funcionamento

- O ciclo `for` valida **todas** as fontes configuradas antes de decidir, pelo que uma única resposta devolve todos os erros de `body`, `query` e `params` de uma vez.
- `res.locals.validated[source]` guarda os dados **parseados** — ou seja, com `.trim()`, `.default()` e `z.coerce` já aplicados. O Controller não repete transformações.
- `getValidated<T>()` centraliza o único *cast* necessário: o contrato entre schema e Controller fica explícito no ponto de chamada (`getValidated<CreateCourseDTO>`).
- Se adicionarmos `ValidationError` ao `errorMiddleware` (Aula 28), `next(new ValidationError(errors))` produz automaticamente `400` com o mapa de campos, sem `try/catch` no Controller.
- **Ordem importa:** `express.json()` tem de correr antes do `validateRequest({ body })`, senão `req.body` será `undefined`. Rotas específicas (`/featured`, `/title`, `/pagination`) continuam a ser declaradas antes de `/:id`, conforme `progresso.md:81`.

## 8. Exercícios Práticos Guiados (com Scaffolding)

1. **Exercício 1 (fixação):** Aplica `validateRequest({ params: z.object({ id: z.uuid() }) })` à rota `GET /api/v1/courses/:id` e confirma que um ID não-UUID é bloqueado antes do Service.
2. **Exercício 2 (caso de borda):** Faz uma única requisição com `body` e `query` inválidos ao mesmo tempo e verifica que a resposta contém erros com prefixos `body.` e `query.`.

## 9. Desafio Individual

Refactoriza `validateRequest` para aceitar também `headers` como fonte opcional, mantendo o mesmo formato de mapa de erros, e escreve um teste manual que demonstra que `req.query` original permanece inalterado após a validação coerida.

## 10. Aplicação no Projecto da Empresa

- Mapeia as rotas de `src/routes/courses.routes.ts`, `src/routes/instructor.routes.ts` e `src/routes/lessons.routes.ts`: para cada uma, indica quais fontes (`body`, `query`, `params`) devem ser validadas.
- Verifica se existe algum middleware que reatribua `req.query` e anota o risco de o fazer no Express 5.

## 11. Dúvidas e Dificuldades

- **Dúvida:**
- **Esclarecimento:**

## 12. O que Aprendi

- [ ] `validateRequest` é uma *Higher-Order Function* que devolve `RequestHandler`.
- [ ] No Express 5, `req.query` é *getter*: usar `res.locals.validated` em vez de reatribuir.
- [ ] `ValidationError extends AppError` transporta `errors: Record<string, string[]>`.
- [ ] Ordem da cadeia: `express.json()` → `validateRequest` → Controller.

## 13. Critérios de Conclusão

- [ ] Todos os exemplos de código foram executados e compreendidos.
- [ ] Os exercícios práticos e o desafio individual foram concluídos.
- [ ] Os conceitos foram documentados de forma clara.
