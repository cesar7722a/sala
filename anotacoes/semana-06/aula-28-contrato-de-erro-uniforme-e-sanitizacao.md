# Aula 28 — Contrato de Erro Uniforme, RFC 7807 e Sanitização de Entradas

- **Data:** A definir (Semana 06)
- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Unificar todas as respostas de erro da API — validação, regras de negócio, Prisma e falhas inesperadas — num contrato previsível, sem fugas de informação, e fechar a porta ao Mass Assignment e a dados mal sanitizados.

## 2. Objectivos de Aprendizagem

- [ ] Descrever os campos de um contrato de erro consistente e relate os com RFC 7807 (`Problem Details for HTTP APIs`).
- [ ] Estender `errorMiddleware` para tratar `ValidationError`, `ZodError`, `AppError` e códigos do Prisma (`P2002`, `P2025`, `P2003`).
- [ ] Garantir que erros 500 nunca expõem `stack`,SQL ou segredos ao cliente, mas ficam registados no servidor.
- [ ] Aplicar `.strict()` e construção explícita de DTOs para impedir Mass Assignment.
- [ ] Distinguir sanitização de dados de texto (trim/normalização) da validação de formato.

## 3. Pré-requisitos

- Aula 26: `ValidationError` com `errors: Record<string, string[]>`.
- Semana 04: `AppError`, `NotFoundError`, `ConflictError` e `src/middlewares/error.middleware.ts`.
- Semana 05: `Prisma.PrismaClientKnownRequestError` (`P2002`, `P2025`).

## 4. Explicação dos Conceitos

### 4.1 Um único contrato de erro

Uma API consumida por Frontend e por outros serviços precisa de respostas previsíveis. O contrato da formação mantém `status` e `message` (já usados em `src/middlewares/error.middleware.ts:15-55`) e acrescenta `errors` quando há falhas por campo:

```json
{
  "status": "fail",
  "message": "Erro de validação nos dados enviados",
  "errors": {
    "body.title": ["O título deve ter pelo menos 3 caracteres."],
    "query.limit": ["Número esperado, recebido texto"]
  },
  "path": "/api/v1/courses",
  "timestamp": "2026-12-26T10:00:00.000Z"
}
```

**RFC 7807** propõe uma estrutura equivalente com `Content-Type: application/problem+json`:

| RFC 7807 | Contrato da formação | Papel |
| --- | --- | --- |
| `type` | `status`/categoria | URI ou identificador do tipo de erro |
| `title` | `status` | descrição curta e legível da classe do erro |
| `status` | código HTTP | `400`, `401`, `403`, `404`, `409`, `500` |
| `detail` | `message` | explicação específica desta ocorrência |
| `instance` | `path` | rota que gerou o erro |
| extensão `errors` | `errors` | mapa campo → mensagens (não normalizado, mas comum) |

A escolha entre os dois formatos deve ser **única em toda a API**: o importante é nunca alternar entre `{ error: "..." }`, `{ message: "..." }` e texto puro conforme o middleware.

### 4.2 Hierarquia de tratamento no middleware global

A ordem dos `if` vai do mais específico para o mais genérico:

1. `ValidationError` → `400` com `errors` (mapa de campos);
2. `ZodError` (caso algum schema seja chamado directamente no Service/Controller) → `400` com `errors` mapeados a partir de `issues`;
3. `AppError` (e subclasses `NotFoundError`, `ConflictError`, `UnauthorizedError`) → `err.statusCode`;
4. `Prisma.PrismaClientKnownRequestError`:
   - `P2002` (violação de `@unique`) → `409 Conflict`;
   - `P2025` (registo não encontrado) → `404 Not Found`;
   - `P2003` (violação de chave estrangeira) → `409 Conflict` (ex.: criar curso com `instructorId` inexistente);
5. qualquer outro erro → `500` genérico, com log completo no servidor.

> **Por que não devolver `err.message` no 500?** Mensagens de erro do Prisma, do driver `pg` ou de bibliotecas internas podem revelar nomes de tabelas, colunas, consultas SQL ou caminhos do servidor (OWASP API Security Top 10 — *Improper Error Handling* e *Information Leakage*).

### 4.3 Mass Assignment e sanitização

**Mass Assignment** ocorre quando o `req.body` é passado directamente ao ORM:

```typescript
// ❌ perigoso: cliente pode enviar { isPublished: true, price: 0.01 }
await prisma.course.create({ data: req.body });

// ✅ seguro: apenas os campos do contrato, já validados
await prisma.course.create({ data: dto });
```

Três barreiras complementares:

1. **Schema `.strict()` ou *strip* (padrão):** campos não declarados são rejeitados ou removidos antes do Service.
2. **DTO explícito:** o Service constrói o objecto de persistência campo a campo, nunca repassa `req.body`.
3. **Regras de autorização** (Semanas 07–08): mesmo que `isPublished` fosse um campo legítimo, só `ADMIN` pode alterá-lo.

**Sanitização** é diferente de validação: `.trim()` normaliza espaços, `.toLowerCase()` normaliza emails/chaves de pesquisa, e `z.coerce` normaliza números de query. Não apliques `.trim()` a palavras-passe nem transformes dados de forma destructiva sem o documentar no schema — a transformação faz parte do contrato inferido por `z.infer`.

## 5. Como Criar do Zero (Anatomia e Esqueleto Passo a Passo)

**Passo 1: O que importar e de onde vem**

```typescript
import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";
import { ValidationError, type FieldErrorMap } from "../errors/ValidationError.js";
import { Prisma } from "../generated/prisma/client.js";
```

**Passo 2: O esqueleto mínimo funcional**

```typescript
export default function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // 1. ValidationError / ZodError → 400 + errors
  // 2. AppError → err.statusCode
  // 3. Prisma P2002 / P2025 / P2003 → 409 / 404 / 409
  // 4. fallback → 500 + console.error
}
```

**Passo 3: Anatomia dos parâmetros e retornos**

- **Exactamente 4 argumentos** (`err, req, res, _next`): é assim que o Express identifica um middleware de erro.
- `err: unknown` (não `any`) obriga a usar `instanceof` antes de aceder a propriedades como `statusCode` ou `errors`.
- `_next` fica com `_` para indicar que não é usado, mas não pode ser omitido.

**Passo 4: Padrão de uso comum**

Registar o middleware **por último**, depois de todas as rotas e do middleware 404:

```typescript
app.use(routerNotFoundMiddleware);
app.use(errorMiddleware);
```

## 6. Exemplos de Código Completos

```typescript
// src/middlewares/error.middleware.ts
import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";
import { ValidationError, type FieldErrorMap } from "../errors/ValidationError.js";
import { Prisma } from "../generated/prisma/client.js";

function issueMap(error: ZodError): FieldErrorMap {
  const errors: FieldErrorMap = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".") || "body";
    (errors[field] ??= []).push(issue.message);
  }
  return errors;
}

export default function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const base = {
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  };

  if (err instanceof ValidationError) {
    res.status(err.statusCode).json({
      status: "fail",
      message: err.message,
      errors: err.errors,
      ...base,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      status: "fail",
      message: "Erro de validação nos dados enviados",
      errors: issueMap(err),
      ...base,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: "error",
      message: err.message,
      ...base,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const mapped: Record<string, { status: number; message: string }> = {
      P2002: { status: 409, message: "Já existe um registo com esses dados." },
      P2025: { status: 404, message: "Recurso não encontrado." },
      P2003: { status: 409, message: "Referência inválida: o registo associado não existe." },
    };

    const entry = mapped[err.code];
    if (entry) {
      res.status(entry.status).json({
        status: "error",
        message: entry.message,
        ...base,
      });
      return;
    }
  }

  console.error("[Erro Inesperado 500]:", {
    method: req.method,
    url: req.originalUrl,
    message: err instanceof Error ? err.message : "Erro desconhecido",
    stack: err instanceof Error ? err.stack : undefined,
  });

  res.status(500).json({
    status: "error",
    message: "Internal Server Error",
    ...base,
  });
}
```

```typescript
// Exemplo de respostas do contrato unificado
// 400 — validação (body inválido)
// { "status": "fail", "message": "Erro de validação nos dados enviados",
//   "errors": { "body.price": ["O preço deve ser maior que zero."] },
//   "path": "/api/v1/courses", "timestamp": "..." }

// 409 — violação de @unique (P2002)
// { "status": "error", "message": "Já existe um registo com esses dados.",
//   "path": "/api/v1/courses", "timestamp": "..." }

// 500 — erro inesperado (sem stack no cliente)
// { "status": "error", "message": "Internal Server Error",
//   "path": "/api/v1/courses", "timestamp": "..." }
```

## 7. Análise do Funcionamento

- `ValidationError` é checada antes de `AppError` porque a herda; inverter a ordem faria o mapa `errors` perder-se.
- `issueMap` reutiliza `error.issues`, API estável entre Zod v3 e v4; nenhum `z.flattenError()` ou `error.flatten()` é necessário.
- O objecto `mapped` centraliza a tradução de códigos Prisma num único lugar: o Service continua a lançar `NotFoundError`/`ConflictError` para regras de negócio, e o middleware apanha violações que só a base de dados detecta (ex.: concorrência entre dois pedidos com o mesmo `title`).
- Em `500`, `console.error` regista method, URL, mensagem e stack no servidor; a resposta HTTP contém apenas uma mensagem fixa, `path` e `timestamp`, sem dados sensíveis.
- **Nota de segurança:** `path` usa `req.originalUrl`, que pode conter query strings com dados pessoais; em produção, registar `req.path` ou sanitizar valores sensíveis antes de os incluir na resposta.

## 8. Exercícios Práticos Guiados (com Scaffolding)

1. **Exercício 1 (fixação):** Adiciona ao mapa `mapped` o código `P2028` (timeout de transacção) com um `status` e mensagem adequados, e justifica a escolha do código HTTP.
2. **Exercício 2 (caso de borda):** Envia `POST /api/v1/courses` com `title` duplicado e confirma que a resposta é `409` uniforme (via `ConflictError` ou `P2002`), sem `stack`.

## 9. Desafio Individual

Cria uma variante do middleware que devolve `Content-Type: application/problem+json` no formato RFC 7807, mantendo a extensão `errors`, e documenta num pequeno quadro que mudanças seriam necessárias no Frontend para consumir o novo contrato.

## 10. Aplicação no Projecto da Empresa

- Compara `src/middlewares/error.middleware.ts` actual com a versão desta aula: que campos e códigos Prisma faltam?
- Procura em `src/services/` e `src/repositories/` algum `create({ data: req.body })` ou repasse directo de objectos não validados e anota o risco de Mass Assignment.

## 11. Dúvidas e Dificuldades

- **Dúvida:**
- **Esclarecimento:**

## 12. O que Aprendi

- [ ] Contrato único de erro: `status`, `message`, `errors?`, `path`, `timestamp`.
- [ ] Ordem dos `instanceof`: `ValidationError` → `ZodError` → `AppError` → Prisma → 500.
- [ ] `err: unknown` exige *type guards*; nunca expor stack traces no cliente.
- [ ] `.strict()` + DTO explícito bloqueiam Mass Assignment.

## 13. Critérios de Conclusão

- [ ] Todos os exemplos de código foram executados e compreendidos.
- [ ] Os exercícios práticos e o desafio individual foram concluídos.
- [ ] Os conceitos foram documentados de forma clara.
