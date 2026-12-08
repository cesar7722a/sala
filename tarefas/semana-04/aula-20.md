# Tarefas Diárias — Aula 20: Inversão de Dependências (DIP) e Padrão Factory

- **Data:** 2026-12-02
- **Módulo:** Semana 04 — Arquitectura Backend, Padrões e SOLID
- **Objectivo:** Consolidar o princípio DIP, implementar persistência em ficheiros JSON com `node:fs`, construir Factories desacopladas e provar que o Service nunca precisa de saber onde os dados são guardados.

---

## Orientações

1. Resolve as tarefas dentro de `resolucao-tarefas/semana-04/`.
2. Usa sempre `node:fs` e `node:path` para caminhos seguros entre sistemas operativos.
3. Confirma que os teus Services continuam sem importar nenhum módulo concreto de repositório ou do Express.
4. Marca `[x]` apenas após testares no terminal ou Postman.

---

# 🟢 Nível 1 — Fundamentos do DIP e Ficheiros (1–5)

## Tarefa 01 — Criar pasta e ficheiro JSON inicial com `node:fs`

**Objectivo:** Garantir que o ficheiro de dados existe antes de tentar ler.

**Enunciado:** Cria uma função `ensureJsonFile(filePath: string)` que verifica com `fs.existsSync` se o ficheiro existe. Se não existir, cria a pasta pai (`fs.mkdirSync(..., { recursive: true })`) e escreve `"[]"` dentro do ficheiro.

**Dica de arranque:**

```typescript
import fs from "node:fs";
import path from "node:path";

function ensureJsonFile(filePath: string): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  // Verifica e cria o ficheiro...
}
```

- [x] Concluído

---

## Tarefa 02 — Ler e Gravar Arrays Tipados em JSON

**Objectivo:** Serializar e desserializar dados com segurança.

**Enunciado:** Implementa dois métodos privados `readData<T>(filePath: string): T[]` e `writeData<T>(filePath: string, data: T[]): void` usando `JSON.parse` e `JSON.stringify(data, null, 2)`.

**A tua solução:**

```typescript
// Escreve aqui a tua solução
```

- [x] Concluído

---

## Tarefa 03 — Implementar `FileStorageLessonRepository`

**Objectivo:** Cumprir o contrato `ILessonRepository` usando disco em vez de memória.

**Enunciado:** Cria `FileStorageLessonRepository implements ILessonRepository` que lê e grava em `data/lessons.json`. Garante que **não há nenhuma validação de negócio** (`ConflictError`, etc.) dentro do repositório!

**Dica de arranque:**

```typescript
export class FileStorageLessonRepository implements ILessonRepository {
  // Apenas lê, filtra, grava e devolve
}
```

- [x] Concluído

---

## Tarefa 04 — Identificar Acoplamento Forte vs DIP

**Objectivo:** Reconhecer violações de DIP na revisão de código.

**Enunciado:** Explica por que razão o código abaixo viola o Princípio da Inversão de Dependências (DIP):

```typescript
import { InMemoryCoursesRepository } from "../repositories/in-memory/courses.repository.js";

export class CoursesService {
  private repo = new InMemoryCoursesRepository();
}
```

**A tua resposta:**

```text
// porque o VoursesService está a depender dirrectamente de um arquivo de persistencia e não de abstração ou seja não está a cumprir com o princio DIP que os modulos de alto nivel para pode depender dos modulos de baixo nivel
```

- [x] Concluído

---

## Tarefa 05 — Troca de Implementação no `test-service.ts`

**Objectivo:** Provar o polimorfismo de contratos.

**Enunciado:** No teu `test-service.ts`, troca apenas a linha `const repo = new InMemoryLessonRepository()` por `const repo = new FileStorageLessonRepository()` e executa o script duas vezes seguidas. Observa que na segunda execução a aula já persiste no ficheiro!

- [x] Concluído

---

# 🟡 Nível 2 — Padrão Factory e Configuração (6–10)

## Tarefa 06 — Criar a Factory `makeLessonService()`

**Objectivo:** Encapsular a escolha do repositório fora das rotas e dos testes.

**Enunciado:** Cria `factories/lesson.factory.ts` com a função `makeLessonService(): LessonService` que lê `process.env.STORAGE_TYPE` (`"file"` ou `"memory"`).

**Dica de arranque:**

```typescript
export function makeLessonService(): LessonService {
  const storage = process.env.STORAGE_TYPE ?? "memory";
  const repo: ILessonRepository =
    storage === "file"
      ? new FileStorageLessonRepository()
      : new InMemoryLessonRepository();
  return new LessonService(repo);
}
```

- [x] Concluído

---

## Tarefa 07 — Testar `STORAGE_TYPE` via Terminal

**Objectivo:** Mudar o comportamento da aplicação sem editar código.

**Enunciado:** Executa o script chamando a Factory com:

1. `STORAGE_TYPE=memory npx tsx resolucao-tarefas/semana-04/factories/lesson.factory.ts`
2. `STORAGE_TYPE=file npx tsx ...`
   Regista no bloco abaixo qual repositório foi usado em cada caso.
   executei os camandos não teve erro mais também não foi mostrado nada no terminal

- [x] Concluído

---

## Tarefa 08 — Factory Completa para Controller (`makeLessonController`)

**Objectivo:** Simplificar o ficheiro de rotas ao máximo.

**Enunciado:** Expande a Factory para devolver um `LessonsController` já montado com o `LessonService` e o repositório escolhido por ambiente.

- [x] Concluído

---

## Tarefa 09 — Tratar Datas ao Ler JSON (`createdAt`)

**Objectivo:** Lidar com um detalhe real da serialização JSON.

**Enunciado:** Quando fazes `JSON.parse` de um ficheiro JSON, o campo `createdAt` volta como `string` em vez de `Date`. Ajusta o método de leitura do `FileStorage` para reconstruir `createdAt: new Date(item.createdAt)`.

- [x] Concluído

---

## Tarefa 10 — Validar `STORAGE_TYPE` Inválido (Fail-Fast)

**Objectivo:** Prevenir erros silenciosos de configuração.

**Enunciado:** Na tua Factory, se alguém passar `STORAGE_TYPE=mongodb` (um valor não suportado), lança um `Error` claro no arranque em vez de cair silenciosamente em memória.

- [x] Concluído

---

# 🔵 Nível 3 — Desafios Avançados (11–13)

## Tarefa 11 — Repositório Fake para Testes (`MockLessonRepository`)

**Objectivo:** Perceber por que o DIP torna os testes unitários ultra rápidos.

**Enunciado:** Cria um `MockLessonRepository` que devolve sempre uma aula fixa pré-definida para testar o comportamento de `ConflictError` do `LessonService` sem tocar em arrays dinâmicos nem em disco.

- [x] Concluído

---

## Tarefa 12 — Repositório de Matrículas em Ficheiro (`enrollments.json`)

**Objectivo:** Replicar o padrão DIP num segundo domínio da Plataforma de Vídeo-Aulas.

**Enunciado:** Cria `FileStorageEnrollmentsRepository` implementando `IEnrollmentsRepository` e uma Factory `makeEnrollmentsController()`.

- [x] Concluído

---

## Tarefa 13 — Auditoria de Camadas (Check-list SOLID)

**Objectivo:** Garantir independência total entre módulos.

**Enunciado:** Confirma nos teus ficheiros de `Service`:

- Algum Service importa `express`?
- Algum Service importa `node:fs`?
- Algum Repository importa `AppError` ou `ConflictError`?
  Documenta aqui os resultados da tua auditoria.
- [x] Concluído

## a separacao esta bem feita o service trata somente da regra de negocio e lanca o erro para o controller para depois estrutura e encaminhar o middleware de erro global e o repositorir implementa os contratos e nao tem nada de express o controller o unico que conhece o express.

# 🏆 Nível 4 — Desafios Realistas (14–15)

## Tarefa 14 — Persistência Real após Reinício da API

**Objectivo:** Simular comportamento de base de dados numa API Express completa.

**Enunciado:** Arranca a API de tarefas com `STORAGE_TYPE=file`, cria 2 aulas via `POST`, encerra o servidor com `Ctrl+C`, arranca de novo e lista as aulas com `GET`. Confirma que os dados sobreviveram ao reinício.

- [x] Concluído

---

## Tarefa 15 — Preparação para Prisma ORM (Semana 05)

**Objectivo:** Ligar o DIP ao próximo módulo do roadmap.

**Enunciado:** Escreve um parágrafo explicando como, na Semana 05, vais criar `PrismaCoursesRepository implements ICoursesRepository` e apenas adicioná-lo como opção na Factory, mantendo o `CoursesService` e o `CoursesController` intactos.

na semana 05 vai bastrar criar o prismaRepository e como estamos a terbalhar com contratod(DIP) nao vai ser necessario alterar a estrutura do controller nem do service porque os dois arquivos nao conhecem o metodo de persistencia dos dados ou seja basta manter o principio do DIP que os mudulos de alto nivel para podem depender dos modulos de baixo nevel ams sim de abstracao e com isso nao vamos alterar os arquivos de alto nivel

- [x] Concluído
