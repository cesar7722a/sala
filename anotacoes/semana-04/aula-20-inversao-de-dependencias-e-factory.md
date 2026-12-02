# Aula 20 — Inversão de Dependências (DIP), Persistência em JSON e Padrão Factory

- **Data:** 2026-12-02 (Quarta-feira)
- **Semana:** Semana 04 — Arquitectura Backend, Padrões e SOLID
- **Duração da Sessão:** 90 minutos (15 min revisão de tarefas | 25 min teoria DIP & Factory | 40 min código prático no projecto | 10 min fecho e registo)
- **Objectivo Central:** Dominar o **Princípio da Inversão de Dependências (DIP — o "D" do SOLID)** e o padrão **Factory Method**, trocando o armazenamento em memória (`InMemoryCoursesRepository`) por persistência real em ficheiro JSON (`FileStorageCoursesRepository`) através de uma variável de ambiente (`STORAGE_TYPE`), **sem alterar uma única linha do `CoursesService`**.

---

## 1. O que é o DIP (Dependency Inversion Principle)?

O quinto princípio do SOLID diz duas coisas fundamentais:
1. **Módulos de alto nível** (regras de negócio, como `CoursesService`) **não devem depender** de módulos de baixo nível (detalhes de infra-estrutura, como array em memória, ficheiro JSON ou PostgreSQL). **Ambos devem depender de abstracções** (`ICoursesRepository`).
2. **Abstracções não devem depender de detalhes.** Os detalhes devem depender das abstracções.

```text
❌ SEM DIP (Acoplamento Forte):
CoursesService ──(importa directamente)──> InMemoryCoursesRepository
(Se amanhã mudarmos para PostgreSQL/Prisma, temos de abrir e reescrever o CoursesService!)

✅ COM DIP (Inversão de Dependência):
CoursesService ──(depende de)──> <<interface>> ICoursesRepository
                                       ▲
                    ┌──────────────────┴──────────────────┐
                    │                                     │
      InMemoryCoursesRepository             FileStorageCoursesRepository
        (testes rápidos)                     (grava em data/courses.json)
```

---

## 2. O Padrão Factory (`makeCoursesController`)

Se `courses.routes.ts` não deve ficar cheio de `if (process.env.STORAGE_TYPE === "file") ...`, centralizamos a montagem das dependências numa **Factory** (uma função especialista em construir objectos prontos a usar):

- Lê a configuração (`process.env.STORAGE_TYPE`).
- Escolhe qual repositório concreto instanciar.
- Injecta esse repositório no `CoursesService`.
- Injecta o `CoursesService` no `CoursesController`.
- Devolve o `CoursesController` pronto para o Router usar!

---

## 3. "Como Criar do Zero" — Anatomia Passo a Passo

### Passo 1: O Repositório em Ficheiro JSON (`src/repositories/file/courses.file.repository.ts`)

```typescript
import fs from "node:fs";
import path from "node:path";
import type { ICoursesRepository } from "../interfaces/courses.repository.interface.js";
import type { Course, CreateCourseDTO } from "../../types/course.types.js";

export class FileStorageCoursesRepository implements ICoursesRepository {
  private readonly filePath: string;

  constructor(fileName = "courses.json") {
    const dataDir = path.resolve(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, fileName);

    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), "utf-8");
    }
  }

  private readFromFile(): Course[] {
    const raw = fs.readFileSync(this.filePath, "utf-8");
    return JSON.parse(raw) as Course[];
  }

  private writeToFile(courses: Course[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(courses, null, 2), "utf-8");
  }

  findAll(): Course[] {
    return this.readFromFile();
  }

  findById(id: string): Course | undefined {
    return this.readFromFile().find((c) => c.id === id);
  }

  findByTitle(title: string): Course | undefined {
    return this.readFromFile().find(
      (c) => c.title.toLowerCase() === title.toLowerCase(),
    );
  }

  create(data: CreateCourseDTO): Course {
    const courses = this.readFromFile();
    const newCourse: Course = {
      id: String(Date.now()),
      title: data.title,
      price: data.price,
      instructorId: data.instructorId,
      createdAt: new Date(),
    };
    courses.push(newCourse);
    this.writeToFile(courses);
    return newCourse;
  }

  delete(id: string): void {
    const courses = this.readFromFile();
    const filtered = courses.filter((c) => c.id !== id);
    this.writeToFile(filtered);
  }
}
```

### Passo 2: A Factory (`src/factories/courses.factory.ts`)

```typescript
import process from "node:process";
import type { ICoursesRepository } from "../repositories/interfaces/courses.repository.interface.js";
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository.js";
import { FileStorageCoursesRepository } from "../repositories/file/courses.file.repository.js";
import { CoursesService } from "../services/courses.service.js";
import { CoursesController } from "../controllers/courses.controller.js";

export function makeCoursesController(): CoursesController {
  const storageType = process.env.STORAGE_TYPE ?? "memory";

  const repository: ICoursesRepository =
    storageType === "file"
      ? new FileStorageCoursesRepository()
      : new InMemoryCoursesRepository();

  const service = new CoursesService(repository);
  return new CoursesController(service);
}
```

### Passo 3: Router Ultra Limpo (`src/routes/courses.routes.ts`)

```typescript
import { Router } from "express";
import { makeCoursesController } from "../factories/courses.factory.js";
import { adminGuard } from "../middlewares/adminGuard.js";

const coursesController = makeCoursesController();
const coursesRouter = Router();

coursesRouter.get("/featured", coursesController.featured);
coursesRouter.get("/", coursesController.list);
coursesRouter.get("/:id", coursesController.getById);
coursesRouter.post("/", coursesController.create);
coursesRouter.delete("/:id", adminGuard, coursesController.delete);

export default coursesRouter;
```

---

## 4. Como Testar a Troca de Persistência sem Alterar o Service

1. **Modo Memória (padrão):**
   ```bash
   npx tsx src/server.ts
   ```
   Os dados vivem apenas enquanto o processo Node.js está ligado.
2. **Modo Ficheiro JSON:**
   ```bash
   STORAGE_TYPE=file npx tsx src/server.ts
   ```
   Cria um curso com `POST /api/v1/courses`, reinicia o servidor e faz `GET /api/v1/courses` — **o curso continua lá gravado em `data/courses.json`!**

---

## 5. Critérios de Conclusão da Aula 20

- [ ] `FileStorageCoursesRepository` implementado e respeitando integralmente `ICoursesRepository`.
- [ ] Factory `makeCoursesController()` criada e alternando via `STORAGE_TYPE`.
- [ ] `CoursesService` permaneceu **100% intacto** (nem uma linha alterada!).
- [ ] Persistência comprovada após reinício do servidor com `STORAGE_TYPE=file`.
- [ ] `npm run build` sem erros.
