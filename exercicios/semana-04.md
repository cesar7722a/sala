# Exercícios — Semana 04: Arquitectura Backend, Padrões e SOLID

---

## Exercício 4.1: Hierarquia de Erros Customizados e Middleware Global (Básico)

### Enunciado
Cria uma classe base `AppError` que estende a classe nativa `Error` do JavaScript, adicionando propriedades de `statusCode` e indicador se o erro é operacional (erro esperado de negócio) ou de programação. Desenvolve um middleware global de captura de erros no Express para padronizar as respostas.

### Objectivo
Eliminar blocos `try/catch` repetitivos e garantir que respostas de erro internas (500) não exponham *stack traces* em produção.

### Conceitos Envolvidos
- Herança de `Error`.
- Middleware de tratamento de erros com 4 argumentos: `(err, req, res, next)`.
- Distinção entre erros operacionais e bugs não esperados.

### Requisitos
1. Criar `AppError` com `message`, `statusCode` (padrão 400) e `isOperational = true`.
2. Criar classes derivadas: `NotFoundError` (404), `UnauthorizedError` (401), `ConflictError` (409).
3. Middleware global que responde em formato JSON: `{ status: "error", message: string }`.

### Critérios de Avaliação
- [x] Erros instanciados com `AppError` retornam o seu status code específico.
- [x] Erros desconhecidos (ex.: erro de sintaxe) retornam 500 com mensagem genérica "Internal Server Error" sem vazar detalhes internos.

### Espaço para Solução e Observações
```typescript
// src/errors/AppError.ts
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

// src/errors/NotFoundError.ts | UnauthorizedError.ts | ConflictError.ts
export default class NotFoundError extends AppError {
  constructor(message: string) { super(message, 404); }
}

// src/middlewares/error.middleware.ts
export default function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: "error",
      message: err.message,
    });
    return;
  }

  console.error("💥 [Erro Inesperado 500]:", {
    method: req.method,
    url: req.originalUrl,
    message: err instanceof Error ? err.message : "Erro desconhecido",
    stack: err instanceof Error ? err.stack : undefined,
  });

  res.status(500).json({
    status: "error",
    message: "Internal Server Error",
  });
}
```
**Observações e Aprendizados:**
1. **Herança de `Error` + `instanceof AppError`:** Permite distinguir falhas operacionais esperadas (400, 401, 404, 409) de bugs inesperados (500) num único ponto central da aplicação.
2. **Segurança em Produção:** Erros 500 são registados internamente no log do servidor, mas o cliente recebe apenas `"Internal Server Error"`, sem vazar *stack traces* ou detalhes internos.

---

## Exercício 4.2: Refactorização para Camadas Controller-Service-Repository (Intermédio)

### Enunciado
Refactoriza um endpoint monolítico (onde toda a lógica de rota, validação de regras de negócio e manipulação de arrays/dados está dentro da função da rota Express) separando-o estritamente nas camadas: Controller, Service e Repository.

### Objectivo
Aplicar o Princípio da Responsabilidade Única (SRP) e desacoplar a regra de negócio do protocolo HTTP.

### Conceitos Envolvidos
- Controller: Apenas recebe `req`, chama o Service e devolve `res`.
- Service: Contém regras de negócio puras (ex.: não permitir criar item com nome duplicado) e lança `AppError`.
- Repository: Interface e implementação para consulta e persistência dos dados.

### Requisitos
1. Definir uma interface TypeScript `ITasksRepository` com métodos `create`, `findById`, `findByName`, `list`.
2. Criar `InMemoryTasksRepository` que implementa a interface.
3. Criar `CreateTaskService` que recebe o repositório no construtor (Injecção de Dependência).
4. Criar `TasksController` que instancia o service e trata o fluxo HTTP.

### Critérios de Avaliação
- [x] O Service não importa nada do Express (`req`, `res` não existem no Service).
- [x] O Service lança `ConflictError` se a tarefa já existir.
- [x] O Controller não manipula dados directamente, apenas orquestra a chamada.

### Espaço para Solução e Observações
```typescript
// Implementado na Plataforma de Vídeo-Aulas (src/):
// - src/types/course.types.ts (Course, CreateCourseDTO, ListCoursesQueryDTO, PaginatedResult<T>)
// - src/repositories/interfaces/courses.repository.interface.ts (ICoursesRepository)
// - src/repositories/in-memory/courses.repository.ts (InMemoryCoursesRepository)
// - src/services/courses.service.ts (CoursesService sem Express, lançando AppError, ConflictError, NotFoundError)
// - src/controllers/courses.controller.ts (CoursesController com arrow functions e delegação pura)
// - src/routes/courses.routes.ts (Composição das dependências e ligação ao Router)
```
**Observações e Aprendizados:**
1. **Injecção de Dependência via Construtor:** `CoursesService` recebe a interface `ICoursesRepository` e não conhece o array em memória — amanhã podemos trocar por PostgreSQL/Prisma sem alterar o Service.
2. **Binding do `this` com Arrow Functions:** No Express, passar métodos de classe como callbacks perde o contexto `this` se não forem declarados como *arrow functions* (`list = (req, res) => ...`).
3. **Retorno Imutável no Repositório:** `findAll()` devolve `[...this.courses]` para proteger o estado interno da fonte de dados.

---

## Exercício 4.3: Inversão de Dependências e Factory de Serviços (Avançado)

### Enunciado
Implementa o Princípio da Inversão de Dependência (DIP) de forma que a aplicação possa alternar entre dois repositórios diferentes (`InMemoryRepository` para testes rápidos e `FileStorageRepository` para persistir dados num ficheiro JSON local) sem alterar uma única linha de código nos Services. Cria uma Factory de fabricação de serviços.

### Objectivo
Dominar o desacoplamento de alto nível entre módulos de alto nível (domínio) e módulos de baixo nível (infraestrutura).

### Conceitos Envolvidos
- Inversão de Dependência (DIP).
- Design Pattern: Factory Method.
- Contratos com Interfaces estritas.

### Requisitos
1. Criar `FileStorageTasksRepository` que grava e lê de um ficheiro `tasks.json`.
2. Criar `makeCreateTaskService()` que decide qual repositório injectar com base numa variável de ambiente `STORAGE_TYPE`.
3. Demonstrar a troca de repositório sem tocar no código de `CreateTaskService`.

### Critérios de Avaliação
- [x] `CoursesService` depende exclusivamente da abstracção `ICoursesRepository`.
- [x] Mudança de persistência ocorre perfeitamente por configuração externa (`STORAGE_TYPE`).

### Espaço para Solução e Observações
```typescript
// Implementado em src/ e consolidado em resolucao-tarefas/semana-04/:
// - src/repositories/file/courses.file.repository.ts (FileStorageCoursesRepository)
// - src/repositories/factories/courses.factory.ts (makeCoursesController)
// - src/routes/courses.routes.ts (consome makeCoursesController sem acoplamento)
// - resolucao-tarefas/semana-04/factories/{courses,enrollments,lesson}.factory.ts
// - resolucao-tarefas/semana-04/file/{courses,enrollments,lesson}.file.repository.ts
```
**Observações e Aprendizados:**
1. **Inversão de Dependência (DIP):** O `CoursesService` não foi alterado nem numa única linha ao passar de memória para ficheiro JSON, porque depende apenas do contrato `ICoursesRepository`.
2. **Padrão Factory:** Centraliza a leitura de `process.env.STORAGE_TYPE` e instancia as dependências com validação *Fail-Fast* para valores inválidos.
3. **Serialização JSON:** Ao ler registos de um `.json`, campos de data voltam como `string`, sendo necessário reconstruir `new Date(item.createdAt)`.
