# Tarefas Diárias — Aula 29: Validação de Ponta a Ponta na Plataforma de Vídeo-Aulas

- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Objectivo:** Ligar schemas, middleware, paginação e contrato de erro ao API real e verificar com `curl`.
- **Regra:** marca `[x]` apenas depois de executares o código e verificado o resultado.

---

# 🟢 Nível 1 — Fundamentos (1–5)

## Tarefa 01 — Mapear fontes por rota

**Objectivo:** Planear a validação de cada endpoint.

**Enunciado:** Para cada rota em `src/routes/courses.routes.ts`, indica quais fontes (`body`, `query`, `params`) devem ser validadas.

- [ ] Concluído

## Tarefa 02 — Schema de `params` partilhado

**Objectivo:** Evitar duplicação entre rotas.

**Enunciado:** Define `idParamSchema = z.object({ id: z.uuid() })` e lista as três rotas que o reutilizam.

- [ ] Concluído

## Tarefa 03 — Schema de publicação

**Objectivo:** Isolar a operação de `PATCH`.

**Enunciado:** Define `publishCourseBodySchema = z.object({ isPublished: z.boolean() }).strict()` e explica por que não se usa `createCourseBodySchema.partial()`.

- [ ] Concluído

## Tarefa 04 — Ordem dos middlewares

**Objectivo:** Garantir que a validação executa.

**Enunciado:** Escreve a ordem correcta entre `express.json()`, `requestLoggerAndTimer`, `validateRequest`, Controller, middleware 404 e `errorMiddleware`.

**Dica de arranque:** consulta `src/server.ts` e `src/routes/index.ts`.

- [ ] Concluído

## Tarefa 05 — `201 Created` com `Location`

**Objectivo:** Respeitar a semântica HTTP.

**Enunciado:** Explica para que serve o cabeçalho `Location: /api/v1/courses/<id>` numa resposta `201` e como o cliente o pode usar.

- [ ] Concluído

---

# 🟡 Nível 2 — Aplicação (6–10)

## Tarefa 06 — Validar listagem e criação

**Objectivo:** Ligar os schemas principais às rotas.

**Enunciado:** Aplica `validateRequest({ query: listCoursesQuerySchema })` a `GET /` e `validateRequest({ body: createCourseBodySchema })` a `POST /` em `courses.routes.ts`.

- [ ] Concluído

## Tarefa 07 — Simplificar `CoursesController.create`

**Objectivo:** Remover validação manual do Controller.

**Enunciado:** Substitui as verificações de `src/controllers/courses.controller.ts:43-64` por `getValidated<CreateCourseDTO>(res, "body")` e devolve `201` com `Location`.

- [ ] Concluído

## Tarefa 08 — Validar rotas com `:id`

**Objectivo:** Cobrir leitura, publicação e eliminação.

**Enunciado:** Aplica `validateRequest` com `params` (e `body` no `PATCH`) a `GET /:id`, `PATCH /:id` e `DELETE /:id`, mantendo as rotas específicas antes de `/:id`.

- [ ] Concluído

## Tarefa 09 — Validar criação de aulas

**Objectivo:** Estender o padrão a `lessons`.

**Enunciado:** Liga `createLessonBodySchema` a `POST /api/v1/lessons` e confirma `400` para `durationSeconds: 30`.

- [ ] Concluído

## Tarefa 10 — Filtro de título vazio

**Objectivo:** Testar `GET /title`.

**Enunciado:** Liga `listCoursesQueryFilterSchema` (Aula 27, Tarefa 13) a `GET /title` e verifica que `?search=` devolve `400` com `errors["query.search"]`.

- [ ] Concluído

---

# 🔴 Nível 3 — Contexto Corporativo (11–15)

## Tarefa 11 — Matriz `curl` completa

**Objectivo:** Verificar caminhos felizes e de erro.

**Enunciado:** Executa os 7 cenários `curl` da Aula 29 (`201`, `400` body, `400` mass assignment, `400` query, `400` sortBy, `400`/`404` UUID, `400` PATCH) e regista código HTTP e corpo resumido.

- [ ] Concluído

## Tarefa 12 — Ordem entre validação e `adminGuard`

**Objectivo:** Compreender a precedência dos erros.

**Enunciado:** Confirma que `DELETE /api/v1/courses/abc` devolve `400` (UUID inválido) antes de `adminGuard`, e que um UUID válido sem permissão continua bloqueado pelo guard.

- [ ] Concluído

## Tarefa 13 — Bloqueio de alteração de preço

**Objectivo:** Confirmar defesa em camadas.

**Enunciado:** Envia `PATCH /api/v1/courses/:id` com `{ "price": 0.01 }` e confirma que o pedido é rejeitado com `400` sem chegar ao Service.

- [ ] Concluído

## Tarefa 14 — Especificação para o Frontend

**Objectivo:** Documentar o contrato de escrita.

**Enunciado:** Escreve o contrato de `POST /api/v1/courses`: campos obrigatórios, opcionais, limites, exemplos de pedido/resposta e códigos de erro possíveis.

- [ ] Concluído

## Tarefa 15 — Registo na integração com a empresa

**Objectivo:** Fechar o ciclo "aprender e aplicar".

**Enunciado:** Documenta em `integracao-empresa/funcionalidades.md` as melhorias de validação e de contrato de erro aplicadas, seguindo o modelo do Registo 1 e **sem registar credenciais**.

- [ ] Concluído
