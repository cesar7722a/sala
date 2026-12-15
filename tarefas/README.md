# Caderno de Tarefas e Prática Diária

Esta directoria contém as **tarefas diárias de consolidação técnica** para serem realizadas de forma autónoma durante o dia, fora do horário da sessão de aula de 90 minutos.

---

## 1. Princípios e Metodologia das Tarefas

1. **Volume com Propósito (10 a 15 Exercícios por Aula):**
   - A teoria sem prática massiva evapora-se rapidamente. Cada aula conta com uma bateria de **10 a 15 desafios práticos** desenhados para fixar a sintaxe, treinar a musculatura de digitação e consolidar a intuição de engenharia.
2. **Progressão Pedagógica em 3 Níveis:**
   - **Nível 1 (Básico / Fixação — Ex. 1 a 5):** Treino directo de sintaxe, imports, métodos HTTP e status codes.
   - **Nível 2 (Intermédio / Aplicação — Ex. 6 a 10):** Construção de endpoints com parâmetros (`params`, `query`, `body`) e validações defensivas.
   - **Nível 3 (Avançado / Contexto Corporativo — Ex. 11 a 15):** Casos reais da nossa **Plataforma de Vídeo-Aulas**, tratamento de casos de borda e regras de negócio.
3. **Regra de Ouro: "Como Criar do Zero":**
   - Nenhum exercício te deixa no escuro. Todos incluem uma secção com **Dicas de Arranque / Esqueleto de Código** para saberes exactamente o que importar e por onde começar.
4. **Espaço para Resolução:**
   - Cada exercício tem um bloco de código reservado para colares a tua implementação e anotares as tuas dúvidas para a revisão da próxima aula.

---

## 2. Estrutura das Tarefas por Fase e Semana

### Fase 2: APIs e Arquitectura
- **Semana 03: Protocolo HTTP, REST e Express.js**
  - [`semana-03/aula-12.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-03/aula-12.md): 15 Exercícios de Protocolo HTTP, Métodos, Status Codes e Servidor Express.
  - [`semana-03/aula-13.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-03/aula-13.md): 15 Exercícios de Middlewares, Intercepção de Fluxo, Cabeçalhos e Medição de Performance.
  - [`semana-03/aula-14.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-03/aula-14.md): 15 Exercícios de Filtros, Paginação Defensiva (req.query) e Tratamento Centralizado de Erros.
  - [`semana-03/aula-15.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-03/aula-15.md): 15 Exercícios de Organização Modular com `express.Router()`, Separação em Controllers e Middlewares de Rota.

- **Semana 04: Arquitectura Controller-Service-Repository & SOLID**
  - [`semana-04/aula-18.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-04/aula-18.md): 15 Exercícios de Hierarquia de Erros Customizados (`AppError`, `NotFoundError`, `ConflictError`, `UnauthorizedError`) e Middleware Global.
  - [`semana-04/aula-19.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-04/aula-19.md): 15 Exercícios de Arquitectura em 3 Camadas (Controller-Service-Repository), DTOs, Contratos com Interfaces e Injecção de Dependências.
  - [`semana-04/aula-20.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-04/aula-20.md): 15 Exercícios de Inversão de Dependências (DIP), Persistência em JSON (`node:fs`) e Padrão Factory.

- **Semana 05: Bases de Dados Relacionais e ORM (PostgreSQL & Prisma)**
  - [`semana-05/aula-22.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-05/aula-22.md): 15 Exercícios de `schema.prisma`, Relações `1:N`/`N:N`, Enums, Índices e Migrações PostgreSQL.
  - [`semana-05/aula-23.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/tarefas/semana-05/aula-23.md): 15 Exercícios de Prisma Client, `select`/`include`, Prevenção N+1 e `PrismaCoursesRepository`.
