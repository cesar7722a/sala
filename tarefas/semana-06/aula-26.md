# Tarefas Diárias — Aula 26: Middleware Reutilizável de Validação no Express 5

- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Objectivo:** Construir e aplicar `validateRequest({ body?, query?, params? })` sem reatribuir `req.query`.
- **Regra:** marca `[x]` apenas depois de executares o código e verificado o resultado.

---

# 🟢 Nível 1 — Fundamentos (1–5)

## Tarefa 01 — Assinatura de uma HOF

**Objectivo:** Reconhecer o formato de um middleware paramétrico.

**Enunciado:** Escreve a assinatura TypeScript de `validateRequest(schemas: ValidationSchemas): RequestHandler` e explica por que devolve uma função em vez de validar directamente.

**Dica de arranque:** `import type { RequestHandler } from "express";`

- [ ] Concluído

## Tarefa 02 — Classe `ValidationError`

**Objectivo:** Transportar o mapa de erros até ao middleware global.

**Enunciado:** Cria `ValidationError extends AppError` com `errors: Record<string, string[]>` e `statusCode = 400`.

**Dica de arranque:** `src/errors/AppError.ts` define `constructor(message, statusCode = 400)`.

- [ ] Concluído

## Tarefa 03 — Schema de `params`

**Objectivo:** Validar identificadores de rota.

**Enunciado:** Define `idParamSchema = z.object({ id: z.uuid() })` (ou `z.string().uuid()` na v3) e testa `"abc"` e um UUID válido.

- [ ] Concluído

## Tarefa 04 — Aplicar validação a `GET /:id`

**Objectivo:** Bloquear IDs malformados antes do Service.

**Enunciado:** Aplica `validateRequest({ params: idParamSchema })` a `GET /api/v1/courses/:id` e verifica com `curl` o resultado de `/api/v1/courses/abc`.

- [ ] Concluído

## Tarefa 05 — Por que não reatribuir `req.query`

**Objectivo:** Compreender a mudança no Express 5.

**Enunciado:** Explica com as tuas palavras por que `req.query = parsed.data` não funciona no Express 5 e indica onde guardar os dados validados.

- [ ] Concluído

---

# 🟡 Nível 2 — Aplicação (6–10)

## Tarefa 06 — Acumular `issues` de várias fontes

**Objectivo:** Devolver todos os erros numa única resposta.

**Enunciado:** No ciclo sobre `["body", "query", "params"]`, acumula em `FieldErrorMap` cada `issue`, prefixando a chave com a fonte (`body.title`, `query.limit`).

**Dica de arranque:** `(errors[field] ??= []).push(issue.message)`.

- [ ] Concluído

## Tarefa 07 — Accessor tipado

**Objectivo:** Evitar `any` espalhado pelos Controllers.

**Enunciado:** Implementa `getValidated<T>(res, source)` que lê `res.locals.validated[source]` e faz o *cast* num único ponto, e usa-o num Controller com `getValidated<CreateCourseDTO>`.

- [ ] Concluído

## Tarefa 08 — Ordem da cadeia

**Objectivo:** Confirmar que o corpo já foi parseado.

**Enunciado:** Comenta temporariamente `express.json()` em `src/server.ts`, envia `POST /` com JSON e regista o erro; restaura depois e confirma a diferença.

- [ ] Concluído

## Tarefa 09 — Validação simultânea

**Objectivo:** Testar o acumulador de erros.

**Enunciado:** Envia um pedido com `body` e `query` inválidos ao mesmo tempo e confirma que o mapa de erros traz chaves com ambos os prefixos.

- [ ] Concluído

## Tarefa 10 — `req.query` inalterado

**Objectivo:** Verificar que a coerção não muta a requisição.

**Enunciado:** Após `validateRequest({ query: listCoursesQuerySchema })` com `?page=2&limit=10`, imprime `typeof req.query.page` e `res.locals.validated.query.page` e explica a diferença.

- [ ] Concluído

---

# 🔴 Nível 3 — Contexto Corporativo (11–15)

## Tarefa 11 — Validar `PATCH /:id`

**Objectivo:** Combinar `params` e `body` com contratos distintos.

**Enunciado:** Aplica `validateRequest({ params: idParamSchema, body: publishCourseBodySchema })` à rota de publicação de curso, onde `publishCourseBodySchema` aceita apenas `{ isPublished: z.boolean() }` com `.strict()`.

- [ ] Concluído

## Tarefa 12 — Validar `POST /api/v1/lessons`

**Objectivo:** Generalizar o middleware a outro módulo.

**Enunciado:** Liga `createLessonBodySchema` (Aula 25) à rota de criação de aulas e confirma que `durationSeconds: 30` é bloqueado com `400`.

- [ ] Concluído

## Tarefa 13 — Fonte `headers` opcional

**Objectivo:** Extender o middleware sem quebrar o contrato.

**Enunciado:** Adiciona `headers?: ZodType` a `ValidationSchemas` e inclui `"headers"` no ciclo de validação, mantendo o mesmo formato de `FieldErrorMap`.

- [ ] Concluído

## Tarefa 14 — Não validar `/health`

**Objectivo:** Escolher o âmbito correcto do middleware.

**Enunciado:** Explica por que razão `validateRequest` deve ser aplicado por rota (e não globalmente antes do Router) tendo em conta `GET /health` e rotas sem corpo.

- [ ] Concluído

## Tarefa 15 — Express 5 e erros assíncronos

**Objectivo:** Simplificar Controllers async.

**Enunciado:** Remove o `try/catch` com `next(error)` de `CoursesController.create` e confirma que um erro lançado no Service continua a chegar ao `errorMiddleware`.

**Dica de arranque:** Express 5 reencaminha automaticamente promessas rejeitadas de handlers `async`.

- [ ] Concluído
