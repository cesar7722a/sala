# Semana 06: Validação de Dados e Tratamento Consistente de Erros

## 1. Objectivos da Semana
- Compreender a criticidade da validação em *runtime* nas fronteiras da API Backend.
- Dominar a biblioteca Zod para modelação declarativa de contratos de dados (`body`, `query`, `params`).
- Integrar a inferência de tipos do TypeScript com esquemas de validação do Zod (`z.infer`).
- Construir middlewares reutilizáveis para intercepção e sanitização automática de entradas no Express 5.
- Implementar paginação defensiva, ordenação controlada e filtragem de resultados no PostgreSQL via Prisma 7.
- Padronizar as respostas de erro da API seguindo normas reconhecidas (ex.: RFC 7807).

## 2. Conteúdos Previstos e Aulas
- [ ] **Aula 24:** [`aula-24-validacao-em-runtime-e-primeiros-schemas-zod.md`](aula-24-validacao-em-runtime-e-primeiros-schemas-zod.md) — Fronteira de confiança, Zod, schemas primitivos, mensagens personalizadas, `safeParse` e `z.infer`.
- [ ] **Aula 25:** [`aula-25-schemas-compostos-refinamentos-e-coercao.md`](aula-25-schemas-compostos-refinamentos-e-coercao.md) — Objetos, arrays, enums, `.refine()` / `.superRefine()`, `z.coerce`, `.transform()` e política de chaves desconhecidas.
- [ ] **Aula 26:** [`aula-26-middleware-reutilizavel-de-validacao.md`](aula-26-middleware-reutilizavel-de-validacao.md) — Middleware HOF `validateRequest`, `res.locals.validated` no Express 5, `ValidationError` e `getValidated<T>()`.
- [ ] **Aula 27:** [`aula-27-paginacao-defensiva-ordenacao-e-pesquisa.md`](aula-27-paginacao-defensiva-ordenacao-e-pesquisa.md) — Offset vs cursor, `skip`/`take`, `orderBy` por allowlist, pesquisa `ILIKE` e `count` em paralelo no Prisma 7.
- [ ] **Aula 28:** [`aula-28-contrato-de-erro-uniforme-e-sanitizacao.md`](aula-28-contrato-de-erro-uniforme-e-sanitizacao.md) — Contrato uniforme, RFC 7807, `errorMiddleware`, códigos Prisma, sanitização e defesa contra Mass Assignment.
- [ ] **Aula 29:** [`aula-29-validacao-de-ponta-a-ponta-e-verificacao.md`](aula-29-validacao-de-ponta-a-ponta-e-verificacao.md) — Integração nas rotas de cursos e aulas, refactorização do Controller e matriz de verificação com `curl`.

## 3. Exercícios e Tarefas Práticas da Semana
- Caderno de exercícios: [`../../exercicios/semana-06.md`](../../exercicios/semana-06.md) (3 exercícios, sem soluções expostas).
- Tarefas diárias (15 por aula, sem soluções expostas):
  - [`../../tarefas/semana-06/aula-24.md`](../../tarefas/semana-06/aula-24.md)
  - [`../../tarefas/semana-06/aula-25.md`](../../tarefas/semana-06/aula-25.md)
  - [`../../tarefas/semana-06/aula-26.md`](../../tarefas/semana-06/aula-26.md)
  - [`../../tarefas/semana-06/aula-27.md`](../../tarefas/semana-06/aula-27.md)
  - [`../../tarefas/semana-06/aula-28.md`](../../tarefas/semana-06/aula-28.md)
  - [`../../tarefas/semana-06/aula-29.md`](../../tarefas/semana-06/aula-29.md)

## 4. Aplicação no Projecto da Empresa
- Identificar como a validação de parâmetros e payloads é realizada nos endpoints existentes da empresa.
- Avaliar se existem rotas vulneráveis à recepção de tipos inválidos ou dados inexistentes.
- Propor ou implementar schemas de validação mais rigorosos num endpoint prioritário.

## 5. Dúvidas e Conclusões
- Dúvida 1:
- Dúvida 2:
