# Tarefas Diárias — Aula 19: Camadas Controller-Service-Repository, DTOs e Contratos

- **Data:** 2026-12-01
- **Módulo:** Semana 04 — Arquitectura Backend, Padrões e SOLID
- **Objectivo:** Consolidar a separação estrita em 3 camadas, a criação de DTOs, interfaces de Repository, Injecção de Dependências via construtor e a integração com a hierarquia `AppError`.

---

## Orientações

1. Resolve as tarefas dentro de `resolucao-tarefas/semana-04/` (ex.: `tarefa-19.ts` com pastas `errors/`, `repositories/`, `services/`, `controllers/`).
2. **Atenção:** coloca `errors/` na raiz da tua pasta da semana (`resolucao-tarefas/semana-04/errors/`), e **não** dentro de `routes/`.
3. Usa sempre extensões `.js` nos imports relativos para manter compatibilidade com `NodeNext`.
4. Testa os fluxos via Postman ou `curl` antes de marcar `[x]`.

---

# 🟢 Nível 1 — Fundamentos: DTOs e Contratos (1–5)

## Tarefa 01 — Criar a Entidade e DTOs de Vídeo-Aula

**Objectivo:** Separar o modelo completo da entidade dos dados permitidos na criação.

**Enunciado:** Cria `types/lesson.types.ts` com a interface `Lesson` (`id`, `courseId`, `title`, `durationMinutes`, `createdAt`) e o DTO `CreateLessonDTO` (sem `id` nem `createdAt`).

**Dica de arranque:**

```typescript
export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  createdAt: Date;
}

export interface CreateLessonDTO {
  // Completa apenas com os campos que o cliente pode enviar
}
```

**A tua solução:**

```typescript
export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  createdAt: Date;
}

export interface CreateLssonDTO {
  title: string;
  durationMinutes: number;
}
```

- [x] Concluído

---

## Tarefa 02 — Definir a Interface do Repository (`ILessonsRepository`)

**Objectivo:** Criar um contrato independente da tecnologia de armazenamento.

**Enunciado:** Cria `repositories/interfaces/lessons.repository.interface.ts` declarando a interface `ILessonsRepository` com os métodos: `findAllByCourse(courseId: string): Lesson[]`, `findByTitleInCourse(courseId: string, title: string): Lesson | undefined`, `create(data: CreateLessonDTO): Lesson`.

**Dica de arranque:**

```typescript
import type { Lesson, CreateLessonDTO } from "../../types/lesson.types.js";

export interface ILessonsRepository {
  findAllByCourse(courseId: string): Lesson[];
  // Continua os outros dois métodos...
}
```

**A tua solução:**

```typescript
import { CreateLssonDTO, Lesson } from "../../types/lesson.types";

export interface ILessonRepository {
  findAllByCourse(courseId: string): Lesson[];
  findByTitleInCourse(courseId: string, title: string): Lesson | undefined;
  create(data: CreateLssonDTO): Lesson;
}
```

- [x] Concluído

---

## Tarefa 03 — Implementar o Repository em Memória

**Objectivo:** Concretizar o contrato usando um array privado.

**Enunciado:** Cria a classe `InMemoryLessonsRepository implements ILessonsRepository` guardando as aulas num array `private lessons: Lesson[] = []`. Garante que `findAllByCourse` devolve apenas as aulas daquele `courseId`.

**Dica de arranque:**

```typescript
export class InMemoryLessonsRepository implements ILessonsRepository {
  private lessons: Lesson[] = [];

  findAllByCourse(courseId: string): Lesson[] {
    return this.lessons.filter((l) => l.courseId === courseId);
  }
  // Implementa os restantes métodos...
}
```

**A tua solução:**

```typescript
import { CreateLssonDTO, Lesson } from "../../types/lesson.types";
import { ILessonRepository } from "../interfaces/essons.repository.interface.js";

export class InMemoryLessonRepository implements ILessonRepository {
  private lessons: Lesson[] = [];

  findAllByCourse(courseId: string): Lesson[] {
    return this.lessons.filter((l) => l.courseId === courseId);
  }

  findByTitleInCourse(courseId: string, title: string): Lesson | undefined {
    return this.lessons.find(
      (l) => l.courseId === courseId && l.title === title,
    );
  }

  create(data: CreateLssonDTO): Lesson {
    const lesson: Lesson = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date(),
    };

    this.lessons.push(lesson);

    return lesson;
  }
```

- [x] Concluído

---

## Tarefa 04 — DTO de Resposta Paginada Genérico

**Objectivo:** Reutilizar contratos de paginação em qualquer módulo.

**Enunciado:** Cria um tipo genérico `PaginatedResult<T>` contendo `{ page: number; limit: number; totalItems: number; totalPages: number; data: T[] }`. Demonstra como tipar o retorno de uma listagem de cursos usando `PaginatedResult<Course>`.

**Dica de arranque:**

```typescript
export interface PaginatedResult<T> {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  data: T[];
}
```

**A tua solução:**

```typescript
import { Courses } from "../../types/courses.types";
import { PaginatedResult } from "../../types/paginated.types";

export interface ICourseRepository {
  findCOursesWithPaginatio(
    page: string,
    limit: number,
  ): PaginatedResult<Courses>;
```

- [x] Concluído

---

## Tarefa 05 — Identificar Violações de SRP

**Objectivo:** Treinar o olhar crítico de revisão de código.

**Enunciado:** Lê o bloco abaixo e identifica **3 responsabilidades misturadas** que violam o Princípio da Responsabilidade Única (SRP):

```typescript
app.post("/enrollments", (req, res) => {
  const { studentId, courseId } = req.body;
  if (!studentId || !courseId)
    return res.status(400).json({ error: "Inválido" });
  const exists = enrollmentsDB.find(
    (e) => e.studentId === studentId && e.courseId === courseId,
  );
  if (exists) return res.status(409).json({ error: "Já inscrito" });
  enrollmentsDB.push({ id: "1", studentId, courseId });
  return res.status(201).json({ ok: true });
});
```

**A tua resposta:**

- Responsabilidade 1 (Camada HTTP/Controller):
  a responsabilidade sa camada HTTP/controlle é de receber a requisicao e encaminhar ao service e aguakdade a resposta do service para deois enviar para o client
- Responsabilidade 2 (Camada de Negócio/Service):
  a validacao dos dados isso é uma regra de negocio e a as regras de negocios fica no service
- Responsabilidade 3 (Camada de Dados/Repository):
  a persistencia dos dados fica no repository e não no controller
- [x] Concluído

---

# 🟡 Nível 2 — Services e Injecção de Dependências (6–10)

## Tarefa 06 — Criar o `LessonsService` sem Express

**Objectivo:** Isolar regras de negócio do protocolo HTTP.

**Enunciado:** Cria `LessonsService` recebendo `ILessonsRepository` no construtor. Implementa `createLesson(data: CreateLessonDTO)` que:

1. Lança `AppError` (400) se `durationMinutes <= 0`.
2. Lança `ConflictError` (409) se já existir uma aula com o mesmo título no mesmo curso.
3. Cria e devolve a aula.

**Dica de arranque:**

```typescript
export class LessonsService {
  constructor(private readonly lessonsRepository: ILessonsRepository) {}

  createLesson(data: CreateLessonDTO): Lesson {
    // Validações + throw AppError / ConflictError
  }
}
```

**A tua solução:**

```typescript
import { CreateLessonDTO, Lesson } from "../../types/lesson.types";
import { ILessonRepository } from "../interfaces/lessons.repository.interface.js";

export class InMemoryLessonRepository implements ILessonRepository {
  private lessons: Lesson[] = [];

  findAllByCourse(courseId: string): Lesson[] {
    return this.lessons.filter((l) => l.courseId === courseId);
  }

  findByTitleInCourse(courseId: string, title: string): Lesson | undefined {
    return this.lessons.find(
      (l) => l.courseId === courseId && l.title === title,
    );
  }

  create(data: CreateLessonDTO): Lesson {
    const lesson: Lesson = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date(),
    };

    this.lessons.push(lesson);

    return lesson;
  }
}
```

- [x] Concluído

---

## Tarefa 07 — Testar o Service em Memória sem Servidor HTTP

**Objectivo:** Provar que o Service é 100% independente do Express.

**Enunciado:** Cria um pequeno script `test-service.ts` que instancia `InMemoryLessonsRepository` e `LessonsService` **sem importar `express`**, cria uma aula com sucesso e depois tenta criar outra com o mesmo título dentro de um `try/catch`, imprimindo `err instanceof ConflictError`.

**Dica de arranque:**

```typescript
const repo = new InMemoryLessonsRepository();
const service = new LessonsService(repo);
// Chama service.createLesson(...) duas vezes
```

**A tua solução:**

```typescript
import { ConflictError } from "./errors/conflict-error";
import { InMemoryLessonRepository } from "./repositories/in-memory/lesson.repository";
import { LessonService } from "./service/lesson.service";

async function testService() {
  const repo = new InMemoryLessonRepository();
  const service = new LessonService(repo);

  // Primeira criação
  const newLesson = await service.createLesson({
    title: "JavaScript-" + Date.now(),
    courseId: "qwwwew",
    durationMinutes: 12,
  });

  console.log("Aula criada:", newLesson);

  // Segunda criação com o mesmo título
  try {
    service.createLesson({
      title: "JavaScript-" + Date.now(),
      courseId: "qwwwew",
      durationMinutes: 12,
    });
  } catch (error) {
    console.log("É um ConflictError?", error instanceof ConflictError);
  }
}

testService();
```

- [x] Concluído

---

## Tarefa 08 — Criar o `LessonsController` Fino

**Objectivo:** Ligar o HTTP ao Service usando _arrow functions_.

**Enunciado:** Cria `LessonsController` recebendo `LessonsService` no construtor. Implementa o método `create = (req: Request, res: Response) => { ... }` que lê `courseId` de `req.params`, `title` e `durationMinutes` de `req.body`, chama `this.lessonsService.createLesson(...)` e retorna status `201`.

**Dica de arranque:**

```typescript
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  create = (req: Request, res: Response) => {
    // Extrai dados HTTP e chama o service
  };
}
```

**A tua solução:**

```typescript
// import { Request, Response } from "express";
import { LessonService } from "../service/lesson.service";

export class LessonsController {
  constructor(private readonly lessonsService: LessonService) {}

  create = (req: Request<{ courseId: string }>, res: Response) => {
    try {
      const { title, durationMinutes } = req.body;
      const courseId: string = req.params.courseId;

      const newLesson = this.lessonsService.createLesson({
        title,
        courseId,
        durationMinutes,
      });
      res.status(201).json({ sucesso: true, newLesson });
    } catch (error) {
      return res.status(500).json({
        sucesso: false,
        error,
      });
    }
  };
}
```

- [x] Concluído

---

## Tarefa 09 — Ligação das Peças no Router (`lessons.routes.ts`)

**Objectivo:** Compor Repository + Service + Controller no módulo de rotas.

**Enunciado:** Em `lessons.routes.ts`, instancia `InMemoryLessonsRepository`, passa para `LessonsService`, passa para `LessonsController` e regista `POST /courses/:courseId/lessons` e `GET /courses/:courseId/lessons`.

**Dica de arranque:**

```typescript
const lessonsRepository = new InMemoryLessonsRepository();
const lessonsService = new LessonsService(lessonsRepository);
const lessonsController = new LessonsController(lessonsService);

lessonsRouter.post("/courses/:courseId/lessons", lessonsController.create);
```

**A tua solução:**

```typescript
import { Router } from "express";
import { InMemoryLessonRepository } from "../repositories/in-memory/lesson.repository";
import { LessonService } from "../service/lesson.service";
import { LessonsController } from "../controllers/lessons.controller";

const LessonsRepository = new InMemoryLessonRepository();
const LessonsService = new LessonService(LessonsRepository);
const lessonsController = new LessonsController(LessonsService);

const lessonsRouter = Router();

lessonsRouter.post("/courses/:courseId/lessons", lessonsController.create);
```

- [x] Concluído

---

## Tarefa 10 — O Bug do `this` undefined no Express

**Objectivo:** Compreender por que usamos arrow functions nos métodos do Controller.

**Enunciado:** Explica por palavras tuas o que acontece se mudares `create = (req, res) => {}` para `create(req, res) {}` e fizeres `lessonsRouter.post("/", lessonsController.create)`. Por que `this.lessonsService` fica `undefined`?

**A tua explicação:**

```text
porque em javascript quando usamos uma arrow function ele pelo o this do contexto da class onde foi criada e quando usamos uma function tradicionar ele tentar criar o seu proprio contexto por esse motivo ele da undefined
```

- [x] Concluído

---

# 🔵 Nível 3 — Integração de Regras e Múltiplos Repositórios (11–13)

## Tarefa 11 — Regra Cruzada entre Dois Repositórios

**Objectivo:** Orquestrar dois repositórios dentro de um mesmo Service.

**Enunciado:** Na Plataforma de Vídeo-Aulas, não se pode criar uma aula para um curso que não existe! Altera o construtor do `LessonsService` para receber também `ICoursesRepository`. Antes de criar a aula, verifica `coursesRepository.findById(data.courseId)` e lança `NotFoundError` se o curso não existir.

**Dica de arranque:**

```typescript
constructor(
  private readonly lessonsRepository: ILessonsRepository,
  private readonly coursesRepository: ICoursesRepository,
) {}
```

**A tua solução:**

```typescript
import { NotFoundError } from "../errors/not-found-error.js";
import { ICourseRepository } from "../repositories/interfaces/courses.repository.interface.js";
import { ILessonRepository } from "../repositories/interfaces/lessons.repository.interface.js";
import { Courses } from "../types/courses.types.js";
import { CreateLessonDTO, Lesson } from "../types/lesson.types";

export class LessonService {
  constructor(
    private readonly lessonsRepository: ILessonRepository,
    private readonly coursesRepository: ICourseRepository,
  ) {}

  findCousesById(course: string): Courses {
    const exitCourse = this.coursesRepository.findCourseById(course);
    if (!exitCourse) throw new NotFoundError("Curso nao encontrado");
    return exitCourse;
  }
  createLesson(data: CreateLessonDTO): Lesson {
    this.findCousesById(data.courseId);
    const newLesson = this.lessonsRepository.create(data);
    return newLesson;
  }
}
```

- [x] Concluído

---

## Tarefa 12 — Encapsulamento do Array (Imutabilidade no Repository)

**Objectivo:** Impedir que o Service altere o array interno do Repository por acidente.

**Enunciado:** Por que razão `findAll()` no repositório em memória deve retornar `[...this.items]` em vez de `this.items` directamente? Demonstra o risco se o Service fizesse `.push()` ou `.sort()` no resultado de `findAll()`.

**A tua explicação:**

```text
deve receber o `[...this.items]` ai estaremos a proteger os dados do repository e o service nao vaiter como o motificar ai so restaremos a passar um copia ao service e se acontecer qualquer coisa o array inMemory nao vai sofrer
```

- [x] Concluído

---

## Tarefa 13 — Regra de Negócio: Bloquear Eliminação de Curso com Aulas

**Objectivo:** Aplicar lógica corporativa de integridade referencial no Service.

**Enunciado:** No `CoursesService`, implementa `deleteCourse(id: string)` que verifica se o curso tem aulas usando `lessonsRepository.findAllByCourse(id)`. Se houver pelo menos 1 aula, lança `ConflictError("Não é possível eliminar um curso que possui aulas publicadas.")`.

**A tua solução:**

```typescript
  delete = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: courseId } = req.params;
      await this.coursesService.deleteCourses(courseId);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
async findAllLessonsByCourse(coursesId: string): Promise<Lesson[]> {
    const allLesson = this.lessons.filter(
      (lesson) => lesson.courseId === coursesId,
    );

    return allLesson;
  }

  async deleteCourses(courseId: string) {
    const exitLessons =
      await this.lessonsRepository.findAllLessonsByCourse(courseId);

    if (exitLessons.length > 0) {
      throw new ConflictError(
        "Não é possível eliminar um curso que possui aulas publicadas.",
      );
    }

    await this.coursesRepository.deleteCourses(courseId);
  }
```

- [x] Concluído

---

# 🏆 Nível 4 — Desafios Realistas (14–15)

## Tarefa 14 — Módulo de Matrículas (`Enrollments`) Completo em 3 Camadas

**Objectivo:** Construir um novo módulo corporativo de raiz usando Controller-Service-Repository.

**Enunciado:** Implementa o fluxo `POST /api/v1/enrollments` para inscrever um aluno num curso:

1. `Enrollment` e `CreateEnrollmentDTO` (`studentId`, `courseId`).
2. `IEnrollmentsRepository` + `InMemoryEnrollmentsRepository`.
3. `EnrollmentsService`: valida se o curso existe (`NotFoundError` 404) e se o aluno já está inscrito nesse curso (`ConflictError` 409).
4. `EnrollmentsController` + `enrollments.routes.ts` ligado ao `errorMiddleware` global.

**A tua solução:**

```typescript
// Indica os ficheiros criados e cola os trechos principais
```

- [ ] Concluído

---

## Tarefa 15 — Auditoria Completa da API v1

**Objectivo:** Validar todas as respostas HTTP com `errorMiddleware` e 3 camadas.

**Enunciado:** Inicia o teu servidor de tarefas e testa os 5 cenários no Postman/curl registando o status code e JSON retornado:

1. Criar aula em curso inexistente ➔ esperado `404` (`NotFoundError`).
2. Criar aula com duração `-10` ➔ esperado `400` (`AppError`).
3. Criar aula com título duplicado no mesmo curso ➔ esperado `409` (`ConflictError`).
4. Criar aula válida ➔ esperado `201 Created`.
5. Forçar um erro de programação (`throw new Error("boom")`) ➔ esperado `500 Internal Server Error` sem vazar stack trace.

**Registo de testes:**

```text
// Cola aqui os resultados observados
```

- [ ] Concluído
