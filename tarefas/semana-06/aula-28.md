# Tarefas Diárias — Aula 28: Contrato de Erro Uniforme, RFC 7807 e Sanitização

- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Objectivo:** Unificar respostas de erro, proteger contra fugas de informação e bloquear Mass Assignment.
- **Regra:** marca `[x]` apenas depois de executares o código e verificado o resultado.

---

# 🟢 Nível 1 — Fundamentos (1–5)

## Tarefa 01 — Campos do contrato

**Objectivo:** Reconhecer a estrutura uniforme.

**Enunciado:** Lista os campos do contrato de erro da formação e estabelece a correspondência com `type`, `title`, `status`, `detail`, `instance` da RFC 7807.

- [ ] Concluído

## Tarefa 02 — Ordem dos `instanceof`

**Objectivo:** Não perder o mapa `errors`.

**Enunciado:** Explica por que `ValidationError` tem de ser verificada antes de `AppError` no `errorMiddleware`.

- [ ] Concluído

## Tarefa 03 — `issueMap` a partir de `ZodError`

**Objectivo:** Reutilizar `error.issues`.

**Enunciado:** Escreve `issueMap(error: ZodError): Record<string, string[]>` agrupando mensagens por `issue.path.join(".") || "body"`.

- [ ] Concluído

## Tarefa 04 — Códigos do Prisma

**Objectivo:** Traduzir erros de base de dados.

**Enunciado:** Associa `P2002`, `P2025` e `P2003` ao respectivo código HTTP e mensagem amigável em português.

- [ ] Concluído

## Tarefa 05 — `err: unknown`

**Objectivo:** Evitar `any` no tratamento de erros.

**Enunciado:** Explica por que o primeiro parâmetro do middleware de erro deve ser `unknown` e que verificação é obrigatória antes de ler `err.message`.

- [ ] Concluído

---

# 🟡 Nível 2 — Aplicação (6–10)

## Tarefa 06 — Ramo de `ValidationError`

**Objectivo:** Devolver `400` com mapa de campos.

**Enunciado:** Adiciona ao `errorMiddleware` o ramo `err instanceof ValidationError`, respondendo com `{ status: "fail", message, errors, path, timestamp }`.

- [ ] Concluído

## Tarefa 07 — Ramo de `ZodError` directo

**Objectivo:** Cobrir validações fora do middleware.

**Enunciado:** Adiciona o ramo `err instanceof ZodError` usando `issueMap` e confirma que o formato é idêntico ao de `ValidationError`.

- [ ] Concluído

## Tarefa 08 — Fallback 500 sem fugas

**Objectivo:** Proteger dados sensíveis.

**Enunciado:** Confirma que o ramo final responde apenas `{ status: "error", message: "Internal Server Error", path, timestamp }` e regista `stack` somente via `console.error`.

- [ ] Concluído

## Tarefa 09 — Variante RFC 7807

**Objectivo:** Conhecer o padrão alternativo.

**Enunciado:** Escreve um ramo experimental que devolve `application/problem+json` com `type`, `title`, `status`, `detail`, `instance` e a extensão `errors`, e indica quando a equipa deveria adoptá-lo.

- [ ] Concluído

## Tarefa 10 — Sanitização sem destruir credenciais

**Objectivo:** Saber onde não aplicar `.trim()`.

**Enunciado:** Explica por que `.trim()` é adequado em `title` e `email`, mas não em `password` (Semana 07), e regista a regra no teu caderno.

- [ ] Concluído

---

# 🔴 Nível 3 — Contexto Corporativo (11–15)

## Tarefa 11 — Auditoria de Mass Assignment

**Objectivo:** Encontrar repasses inseguros.

**Enunciado:** Procura em `src/controllers/` e `src/services/` algum uso directo de `req.body` na criação/actualização e regista os ficheiros e linhas encontrados.

- [ ] Concluído

## Tarefa 12 — Publicação restrita

**Objectivo:** Impedir alteração de preço via `PATCH`.

**Enunciado:** Testa `PATCH /api/v1/courses/:id` com `{ "price": 0.01 }` e confirma `400` usando `publishCourseBodySchema.strict()`.

- [ ] Concluído

## Tarefa 13 — Matriz de ramos do middleware

**Objectivo:** Validar todos os caminhos de erro.

**Enunciado:** Provoca e regista um caso de cada ramo: `400` (validation), `400` (Zod directo), `404` (`NotFoundError`/`P2025`), `409` (`ConflictError`/`P2002`), `500` (erro forçado em desenvolvimento).

- [ ] Concluído

## Tarefa 14 — `path` e dados sensíveis

**Objectivo:** Avaliar fuga de PII em logs/respostas.

**Enunciado:** Explica o risco de incluir `req.originalUrl` (com query strings) no corpo do erro e propõe uma mitigação para produção.

- [ ] Concluído

## Tarefa 15 — Contrato para o Frontend

**Objectivo:** Documentar a API para o consumidor.

**Enunciado:** Escreve um quadro com os códigos `400`, `401`, `403`, `404`, `409`, `500`, o formato do corpo e um exemplo de `errors` por campo.

- [ ] Concluído
