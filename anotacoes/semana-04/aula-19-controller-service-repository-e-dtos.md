# Aula 19 — Refactorização Prática em 3 Camadas: Controller, Service, Repository e DTOs

- **Data:** 2026-12-01 (Terça-feira)
- **Semana:** Semana 04 — Arquitectura Backend, Padrões e SOLID
- **Duração da Sessão:** 90 minutos (15 min avaliação da Aula 18 | 25 min teoria DTOs & Contratos | 40 min refactorização guiada no projecto | 10 min fecho e registo)
- **Objectivo Central:** Aplicar na prática a arquitectura em 3 camadas no projecto principal (`src/`) da **Plataforma de Vídeo-Aulas**, unindo a hierarquia de erros criada na Aula 18 (`AppError`, `NotFoundError`, `ConflictError`) aos princípios **SRP (Single Responsibility Principle)** e **DIP (Dependency Inversion Principle)**.

---

## 1. Conexão com a Aula 18: Do Erro Global à Arquitectura Limpa

Na Aula 18 construíste a base de tratamento de excepções em [`src/errors/`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/src/errors/AppError.ts) e [`src/middlewares/error.middleware.ts`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/src/middlewares/error.middleware.ts), e estudaste a teoria do padrão **Controller → Service → Repository**.

Hoje vamos ligar as duas metades na nossa API real:
- Antes, [`src/controllers/courses.controller.ts`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/src/controllers/courses.controller.ts) guardava o array `courses[]` na memória, filtrava cursos, paginava e validava preços tudo no mesmo ficheiro.
- Hoje, vamos **desacoplar** cada responsabilidade no seu lugar exacto!

```text
HTTP Request (POST /api/v1/courses)
       │
       ▼
[courses.routes.ts] ──> encaminha para o método do Controller
       │
       ▼
[courses.controller.ts] ──> extrai req.body / req.query / req.params -> valida formato HTTP -> chama Service
       │
       ▼ (passa um DTO tipado)
[courses.service.ts] ──> aplica REGRAS DE NEGÓCIO (ex: título duplicado? minPrice > maxPrice?)
       │                 se falhar, faz `throw new ConflictError(...)` ou `throw new AppError(...)`
       │                 não importa `express`!
       ▼ (depende apenas da interface ICoursesRepository)
[courses.repository.ts] ──> executa operações puras de dados (findAll, findById, findByTitle, create, delete)
```

---

## 2. O que são DTOs (Data Transfer Objects) e Contratos (Interfaces)?

### 2.1. DTO — Data Transfer Object
Um **DTO** é um contrato TypeScript (`interface` ou `type`) que define **exactamente quais dados entram** e **quais dados saem** de uma camada, sem acoplar o Service ao objecto `req.body` do Express.

- **Porquê usar?** O cliente HTTP pode enviar campos maliciosos ou extra no JSON (ex.: `isAdmin: true`, `createdAt: "1999"`). O DTO garante que o Service só recebe o que precisa.

```typescript
// Exemplo na Plataforma de Vídeo-Aulas:
export interface CreateCourseDTO {
  title: string;
  price: number;
  instructorId: number;
}

export interface ListCoursesFiltersDTO {
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
}
```

### 2.2. Contrato do Repository (`ICoursesRepository`)
No TypeScript, uma `interface` define **o que** o repositório sabe fazer, sem dizer **como** ele guarda os dados (se é num array em memória, num ficheiro JSON ou no PostgreSQL com Prisma).

> [!IMPORTANT]
> O **Service** nunca deve saber se os cursos vêm de um array `[]` ou de uma base de dados SQL. Ele conversa apenas com o contrato `ICoursesRepository`.

---

## 3. "Como Criar do Zero" — Anatomia Passo a Passo

### Passo 1: Definir Entidade e DTOs (`src/types/course.types.ts`)
```typescript
export interface Course {
  id: string;
  title: string;
  price: number;
  instructorId: number;
  createdAt: Date;
}

export interface CreateCourseDTO {
  title: string;
  price: number;
  instructorId: number;
}

export interface ListCoursesQueryDTO {
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
}
```

### Passo 2: Definir o Contrato do Repository (`src/repositories/interfaces/courses.repository.interface.ts`)
```typescript
import type { Course, CreateCourseDTO } from "../../types/course.types.js";

export interface ICoursesRepository {
  findAll(): Course[];
  findById(id: string): Course | undefined;
  findByTitle(title: string): Course | undefined;
  create(data: CreateCourseDTO): Course;
  delete(id: string): void;
}
```

### Passo 3: Criar a Implementação em Memória (`src/repositories/in-memory/courses.repository.ts`)
```typescript
import type { ICoursesRepository } from "../interfaces/courses.repository.interface.js";
import type { Course, CreateCourseDTO } from "../../types/course.types.js";

export class InMemoryCoursesRepository implements ICoursesRepository {
  private courses: Course[] = [
    {
      id: "1",
      title: "Fundamentos de Node.js e TypeScript",
      price: 15000,
      instructorId: 101,
      createdAt: new Date(),
    },
  ];

  findAll(): Course[] {
    return [...this.courses];
  }

  findById(id: string): Course | undefined {
    return this.courses.find((course) => course.id === id);
  }

  findByTitle(title: string): Course | undefined {
    return this.courses.find(
      (course) => course.title.toLowerCase() === title.toLowerCase(),
    );
  }

  create(data: CreateCourseDTO): Course {
    const newCourse: Course = {
      id: String(Date.now()),
      title: data.title,
      price: data.price,
      instructorId: data.instructorId,
      createdAt: new Date(),
    };
    this.courses.push(newCourse);
    return newCourse;
  }

  delete(id: string): void {
    const index = this.courses.findIndex((course) => course.id === id);
    if (index !== -1) {
      this.courses.splice(index, 1);
    }
  }
}
```

### Passo 4: Criar o Service Puro com Injecção de Dependência (`src/services/courses.service.ts`)
Repara que **não há nenhum `import` do Express aqui dentro!** Os erros são lançados usando a nossa hierarquia `AppError` da Aula 18:

```typescript
import type { ICoursesRepository } from "../repositories/interfaces/courses.repository.interface.js";
import type { Course, CreateCourseDTO } from "../types/course.types.js";
import { AppError } from "../errors/AppError.js";
import ConflictError from "../errors/ConflictError.js";
import NotFoundError from "../errors/NotFoundError.js";

export class CoursesService {
  // Injecção de Dependência via construtor!
  constructor(private readonly coursesRepository: ICoursesRepository) {}

  createCourse(data: CreateCourseDTO): Course {
    if (data.price <= 0) {
      throw new AppError("O preço do curso deve ser maior que zero.", 400);
    }

    const existing = this.coursesRepository.findByTitle(data.title);
    if (existing) {
      throw new ConflictError(`Já existe um curso com o título '${data.title}'.`);
    }

    return this.coursesRepository.create(data);
  }

  getCourseById(id: string): Course {
    const course = this.coursesRepository.findById(id);
    if (!course) {
      throw new NotFoundError(`Curso com ID '${id}' não encontrado!`);
    }
    return course;
  }
}
```

### Passo 5: Controller Fino (`src/controllers/courses.controller.ts`)
O Controller já não tem lógica de negócio nem `if (!course) return res.status(404)...` repetidos — o Service lança `NotFoundError` / `ConflictError` e o `errorMiddleware` global trata da resposta HTTP!

```typescript
import type { Request, Response } from "express";
import type { CoursesService } from "../services/courses.service.js";
import { AppError } from "../errors/AppError.js";

export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  getById = (req: Request, res: Response) => {
    const id = String(req.params.id);
    const course = this.coursesService.getCourseById(id);
    return res.status(200).json({ success: true, data: course });
  };

  create = (req: Request, res: Response) => {
    const { title, price, instructorId } = req.body;
    if (!title || typeof price !== "number" || !instructorId) {
      throw new AppError(
        "Campos obrigatórios inválidos: 'title', 'price' e 'instructorId'.",
        400,
      );
    }

    const created = this.coursesService.createCourse({ title, price, instructorId });
    return res.status(201).json({ success: true, data: created });
  };
}
```

> [!TIP]
> **Por que usamos `getById = (req, res) => { ... }` (arrow function) dentro da classe Controller?**
> Quando passamos `coursesRouter.get("/:id", coursesController.getById)` no Express, o JavaScript perde a referência ao `this` se usarmos um método normal `getById(req, res)`. Usar *arrow function* na propriedade da classe garante que `this.coursesService` esteja sempre vinculado correctamente!

---

## 4. Critérios de Conclusão da Aula 19

- [ ] `src/types/course.types.ts` criado com entidade `Course` e DTOs de entrada/saída.
- [ ] `ICoursesRepository` definido e implementado por `InMemoryCoursesRepository`.
- [ ] `CoursesService` implementado sem qualquer dependência do Express e lançando `AppError`, `ConflictError` e `NotFoundError`.
- [ ] `CoursesController` refactorizado para orquestrar apenas HTTP e delegar para `CoursesService`.
- [ ] Todos os endpoints de `/api/v1/courses` testados (200, 201, 204, 400, 404, 409) e `npm run build` com 0 erros.
