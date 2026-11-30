# Aula 18 — Introdução à Arquitectura Controller-Service-Repository e Separação de Responsabilidades

- **Data:** 2026-11-30
- **Semana:** Semana 04
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Introdução à arquitectura Controller-Service-Repository, compreendendo a separação de responsabilidades entre a camada HTTP, as regras de negócio e o acesso aos dados.

Aplicação prática do princípio SRP (Single Responsibility Principle), primeiro princípio do SOLID, através da refactorização de uma funcionalidade de criação de cursos numa API Express com TypeScript.

## 2. Objectivos de Aprendizagem

- [ ] Compreender os problemas causados pela concentração de responsabilidades num único Controller.
- [ ] Identificar as responsabilidades de Controller, Service e Repository.
- [ ] Compreender a diferença entre lógica HTTP, regras de negócio e persistência.
- [ ] Aplicar o princípio SRP na organização de uma aplicação Backend.
- [ ] Criar um Service independente do Express.
- [ ] Criar um Repository para centralizar o acesso aos dados.
- [ ] Compreender como as três camadas comunicam entre si.
- [ ] Implementar uma funcionalidade de criação de cursos sem utilizar directamente o Prisma.
- [ ] Compreender como esta arquitectura prepara a aplicação para receber PostgreSQL e Prisma ORM.

## 3. Pré-requisitos

### Conhecimentos prévios

- Conhecer JavaScript e TypeScript.
- Compreender funções, parâmetros, retornos e interfaces.
- Compreender módulos ES Modules (`import` e `export`).
- Saber criar servidores utilizando Express.
- Conhecer `req`, `res`, `next` e os métodos HTTP.
- Compreender a separação entre Routes e Controllers estudada anteriormente.
- Conhecer operações básicas de arrays, como `find`, `filter` e `push`.
- Ter noções de Promises e `async/await`.

### Ferramentas e dependências

- Node.js LTS.
- TypeScript.
- Express.
- `@types/express`.
- `tsx`.
- VS Code.
- Terminal Linux.

Dependências necessárias:

```bash
npm install express
npm install -D typescript tsx @types/node @types/express
```

Nesta aula não vamos precisar de instalar Prisma nem PostgreSQL. Vamos utilizar um Repository em memória para compreender a arquitectura sem introduzir ainda os detalhes da persistência.

## 4. Explicação dos Conceitos

### 4.1. O problema de um Controller com demasiadas responsabilidades

Vamos começar com uma situação que provavelmente já encontraste ao desenvolver APIs.

Imagina que temos uma rota para criar cursos numa plataforma de vídeo-aulas.

O cliente envia:

```http
POST /courses
Content-Type: application/json
```

Com o seguinte corpo:

```json
{
  "title": "Node.js para Backend",
  "price": 15000
}
```

Podemos implementar tudo directamente no Controller:

```typescript
export async function createCourse(req, res) {
  const { title, price } = req.body;

  // Validar dados
  if (!title || price <= 0) {
    return res.status(400).json({
      message: "Dados inválidos",
    });
  }

  // Verificar se já existe
  const existingCourse = await prisma.course.findFirst({
    where: { title },
  });

  if (existingCourse) {
    return res.status(409).json({
      message: "Já existe um curso com este título",
    });
  }

  // Guardar na base de dados
  const course = await prisma.course.create({
    data: { title, price },
  });

  // Responder ao cliente
  return res.status(201).json(course);
}
2;
```

O código pode funcionar, mas observa as responsabilidades que esta função está a acumular:

1. Recebe informações do pedido HTTP.
2. Extrai os dados do corpo do pedido.
3. Valida os dados recebidos.
4. Verifica regras relacionadas com a criação do curso.
5. Comunica directamente com a base de dados.
6. Decide os códigos de estado HTTP.
7. Constrói a resposta enviada ao cliente.

O problema não é a quantidade de linhas. O problema é a quantidade de motivos diferentes que podem obrigar-nos a alterar esta função.

Por exemplo:

- Se mudar a forma como recebemos os dados HTTP, alteramos o Controller.
- Se mudar uma regra de criação de cursos, alteramos o Controller.
- Se mudar a tecnologia de persistência, alteramos o Controller.
- Se mudar a estrutura da resposta HTTP, alteramos o Controller.

Estamos a concentrar decisões diferentes no mesmo local.

**A pergunta que orienta esta aula é: como podemos separar estas responsabilidades sem perder a comunicação entre elas?**

### 4.2. O que significa separar responsabilidades?

Separar responsabilidades significa organizar o código de modo que cada componente tenha uma função bem definida.

Não significa simplesmente criar mais ficheiros.

Significa que cada componente deve conhecer apenas aquilo de que precisa para cumprir a sua responsabilidade.

Vamos dividir o exemplo anterior em três partes:

<box border radius="lg" padding={3} gap={3}>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} gap={1}>
    **1. Controller — camada HTTP**

    - Recebe o pedido.
    - Extrai os dados.
    - Chama o Service.
    - Converte o resultado numa resposta HTTP.

  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(16,185,129,0.10)" radius="md" padding={3} gap={1}>
    **2. Service — camada de negócio**

    - Aplica regras de negócio.
    - Verifica se o curso pode ser criado.
    - Decide que operação deve ser executada.
    - Coordena o acesso aos dados.

  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(168,85,247,0.10)" radius="md" padding={3} gap={1}>
    **3. Repository — camada de dados**

    - Procura cursos.
    - Guarda cursos.
    - Actualiza cursos.
    - Elimina cursos.

  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(148,163,184,0.12)" radius="md" padding={3} align="center">
    **Fonte de dados**

    <text color="secondary" size="sm">Inicialmente memória; futuramente PostgreSQL com Prisma.</text>

  </box>
</box>

Agora cada componente possui uma responsabilidade mais clara.

### 4.3. Controller — responsável pela comunicação HTTP

O Controller é a camada que recebe os pedidos encaminhados pelo Express.

A sua preocupação principal é a comunicação com o cliente HTTP.

Por exemplo:

```typescript
export async function createCourseController(req, res, next) {
  try {
    const course = await createCourseService.execute(req.body);

    return res.status(201).json({
      success: true,
      data: course,
    });
  } catch (error) {
    next(error);
  }
}
```

Observa o que desapareceu:

- Já não temos consultas Prisma.
- Já não temos regras de negócio.
- Já não temos verificações de duplicação.
- Já não temos a implementação da persistência.

O Controller limita-se a receber o pedido, chamar o Service e preparar a resposta.

**Uma ideia importante:** o Controller conhece o Express. O Service não deve precisar de conhecer o Express para executar as regras de negócio.

### 4.4. Service — responsável pelas regras de negócio

O Service contém as decisões que determinam o comportamento da aplicação.

Imagina que a regra de criação de cursos estabelece:

- O título é obrigatório.
- O preço deve ser superior a zero.
- Não podem existir dois cursos com o mesmo título.

Estas regras não pertencem ao protocolo HTTP.

Podemos executar a mesma operação através de diferentes entradas:

```text
Pedido HTTP ───────────────┐
                          │
Painel administrativo ────┼──> CourseService
                          │
Tarefa agendada ──────────┘
```

Todos podem utilizar o mesmo Service.

É esta independência que torna a camada de negócio reutilizável.

O Service não precisa de saber se a operação foi iniciada por uma rota Express, por uma tarefa agendada ou por outro módulo.

### 4.5. Repository — responsável pelo acesso aos dados

O Repository representa a camada responsável por comunicar com a fonte de dados.

Por exemplo:

```typescript
export class CourseRepository {
  async findByTitle(title: string) {
    // Procurar curso
  }

  async create(data: CreateCourseInput) {
    // Guardar curso
  }
}
```

O Service pode pedir ao Repository:

- Procura um curso com este título.
- Guarda este novo curso.

O Repository trata dos detalhes de acesso aos dados.

Na Semana 05, quando estudarmos Prisma, poderemos substituir a implementação em memória por uma implementação que utiliza Prisma e PostgreSQL.

### 4.6. A diferença entre regra de negócio e operação de persistência

Esta distinção é fundamental.

Imagina a seguinte situação:

Um utilizador tenta criar um curso com o título "Node.js para Backend".

**Regra de negócio:**

Não podemos permitir dois cursos com o mesmo título.

**Operação de persistência:**

Precisamos de consultar a fonte de dados para descobrir se já existe um curso com esse título.

São coisas relacionadas, mas não são a mesma responsabilidade.

O Service decide que é necessário verificar a existência do curso.

O Repository executa a operação de procura.

Visualmente:

```text
CourseService
     │
     │ "Existe um curso com este título?"
     ▼
CourseRepository
     │
     │ Consulta a fonte de dados
     ▼
Fonte de dados
     │
     │ Devolve o resultado
     ▼
CourseRepository
     │
     │ Devolve o resultado ao Service
     ▼
CourseService
     │
     │ Decide se permite ou rejeita a criação
     ▼
Controller
     │
     │ Devolve a resposta HTTP
     ▼
Cliente
```

### 4.7. O princípio SRP — Single Responsibility Principle

O primeiro princípio de SOLID é o Single Responsibility Principle.

Uma formulação conhecida deste princípio é:

> A class should have only one reason to change.

Em português:

Uma classe deve ter apenas um motivo para mudar.

Isto não significa que uma classe só possa ter um método.

Significa que as responsabilidades que reúne devem pertencer ao mesmo motivo de mudança.

Exemplo:

Imagina uma classe que:

- Valida cursos.
- Envia emails.
- Guarda dados na base de dados.
- Gera relatórios.

Temos diferentes motivos para alterar essa classe.

Se a regra de validação mudar, alteramos a classe.

Se o fornecedor de emails mudar, alteramos a mesma classe.

Se a base de dados mudar, voltamos a alterar a mesma classe.

Estamos a criar uma classe com responsabilidades pouco relacionadas.

Com SRP, procuramos separar estas preocupações.

```text
Antes:

CourseManager
 ├── Validar curso
 ├── Guardar curso
 ├── Enviar email
 └── Gerar relatório


Depois:

CourseService
 └── Regras de negócio dos cursos

CourseRepository
 └── Acesso aos dados

EmailService
 └── Envio de emails

ReportService
 └── Geração de relatórios
```

Não precisamos de criar uma classe para cada pequeno método. A separação deve acompanhar responsabilidades reais e coerentes.

### 4.8. O que significa uma camada depender de outra?

Na arquitectura que estamos a construir, existe uma direcção de comunicação:

```text
Controller → Service → Repository
```

O Controller precisa do Service para executar a operação.

O Service precisa do Repository para consultar ou persistir dados.

O Repository comunica com a fonte de dados.

Esta organização ajuda a evitar que as camadas superiores precisem de conhecer detalhes internos das inferiores.

Por exemplo, o Controller não precisa de saber se os dados estão guardados:

- Num array em memória.
- Numa base de dados PostgreSQL.
- Numa base de dados MySQL.
- Noutro sistema de persistência.

O Controller apenas chama o Service.

### 4.9. O que ainda vamos estudar sobre SOLID?

Nesta aula vamos concentrar-nos principalmente no SRP.

Os restantes princípios serão aprofundados progressivamente:

| Princípio | O que vamos aprender                                                      |
| --------- | ------------------------------------------------------------------------- |
| SRP       | Separar responsabilidades e motivos de mudança.                           |
| OCP       | Estender funcionalidades sem modificar constantemente o código existente. |
| LSP       | Substituir implementações sem quebrar o comportamento esperado.           |
| ISP       | Criar contratos pequenos e específicos.                                   |
| DIP       | Depender de abstracções em vez de implementações concretas.               |

A separação entre Service e Repository já prepara o terreno para compreendermos melhor DIP e Dependency Injection.

## 5. Como Criar do Zero (Anatomia e Esqueleto Passo a Passo)

Vamos construir uma funcionalidade de criação de cursos utilizando as três camadas.

### Passo 1: O que importar e de onde vem

No Controller, vamos precisar dos tipos disponibilizados pelo Express:

```typescript
import type { Request, Response, NextFunction } from "express";
```

- `Request`: representa o pedido HTTP.
- `Response`: representa a resposta HTTP.
- `NextFunction`: representa a função que permite continuar o fluxo do Express ou encaminhar um erro.

No Service, não precisamos de importar Express.

O Service deve trabalhar com os dados e as regras de negócio, independentemente do transporte HTTP.

No Repository, também não precisamos de importar Express.

A sua responsabilidade é trabalhar com a fonte de dados.

### Passo 2: O esqueleto mínimo funcional

Primeiro, definimos a estrutura:

```text
src/
│
├── controllers/
│   └── courses.controller.ts
│
├── services/
│   └── courses.service.ts
│
├── repositories/
│   ├── interfaces/
│   │   └── course.repository.interface.ts
│   └── in-memory/
│       └── course.repository.ts
│
├── routes/
│   └── courses.routes.ts
│
├── types/
│   └── course.ts
│
└── server.ts
```

Cada pasta representa uma responsabilidade:

- `controllers/`: comunicação HTTP.
- `services/`: regras de negócio.
- `repositories/`: acesso aos dados.
- `repositories/interfaces/`: contratos que definem as operações necessárias.
- `routes/`: declaração e organização das rotas.
- `types/`: tipos partilhados pela funcionalidade.

Agora definimos os dados do domínio:

```typescript
export interface Course {
  id: number;
  title: string;
  price: number;
}

export interface CreateCourseInput {
  title: string;
  price: number;
}
```

O tipo `Course` representa um curso existente.

O tipo `CreateCourseInput` representa os dados necessários para criar um curso. Não possui `id`, porque esse identificador será atribuído pelo sistema.

### Passo 3: Anatomia dos parâmetros e retornos

Vamos analisar uma operação do Repository:

```typescript
findByTitle(title: string): Promise<Course | null>;
```

- `findByTitle`: nome da operação.
- `title`: título que queremos procurar.
- `string`: tipo do argumento.
- `Promise`: a operação pode ser assíncrona.
- `Course | null`: pode devolver um curso ou indicar que não encontrou nenhum.

Agora uma operação do Service:

```typescript
execute(input: CreateCourseInput): Promise<Course>;
```

- `execute`: operação de criação.
- `input`: dados necessários para criar o curso.
- `CreateCourseInput`: estrutura dos dados recebidos.
- `Promise<Course>`: devolve um curso depois da operação ser concluída.

Por fim, o Controller:

```typescript
createCourseController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void>
```

O Controller recebe os objectos HTTP e devolve uma Promise que representa a execução assíncrona da operação.

### Passo 4: Padrão de uso comum

O fluxo será:

```text
POST /courses
      │
      ▼
courses.routes.ts
      │
      ▼
courses.controller.ts
      │
      ▼
courses.service.ts
      │
      ▼
course.repository.ts
      │
      ▼
Array em memória
```

A resposta percorre o fluxo inverso:

```text
Array em memória
      │
      ▼
Repository devolve o curso
      │
      ▼
Service devolve o resultado
      │
      ▼
Controller constrói a resposta HTTP
      │
      ▼
Cliente recebe HTTP 201
```

## 6. Exemplos de Código Completos

Vamos implementar a funcionalidade de criação de cursos.

### 6.1. Tipos — `src/types/course.ts`

```typescript
export interface Course {
  id: number;
  title: string;
  price: number;
}

export interface CreateCourseInput {
  title: string;
  price: number;
}
```

### 6.2. Contrato do Repository — `src/repositories/interfaces/course.repository.interface.ts`

```typescript
import type { Course, CreateCourseInput } from "../../types/course.js";

export interface ICourseRepository {
  findByTitle(title: string): Promise<Course | null>;

  create(data: CreateCourseInput): Promise<Course>;
}
```

Este contrato define as operações de que o Service necessita.

Não especifica se os dados vêm de um array, PostgreSQL, MySQL ou outra fonte.

### 6.3. Implementação em memória — `src/repositories/in-memory/course.repository.ts`

```typescript
import type { Course, CreateCourseInput } from "../../types/course.js";

import type { ICourseRepository } from "../interfaces/course.repository.interface.js";

export class InMemoryCourseRepository implements ICourseRepository {
  private courses: Course[] = [];

  private nextId = 1;

  async findByTitle(title: string): Promise<Course | null> {
    const course = this.courses.find(
      (item) => item.title.toLowerCase() === title.toLowerCase(),
    );

    return course ?? null;
  }

  async create(data: CreateCourseInput): Promise<Course> {
    const course: Course = {
      id: this.nextId++,
      title: data.title,
      price: data.price,
    };

    this.courses.push(course);

    return course;
  }
}
```

O array está dentro do Repository.

Isto significa que o Service não precisa de conhecer a estrutura interna utilizada para guardar os cursos.

### 6.4. Service — `src/services/courses.service.ts`

```typescript
import type { Course, CreateCourseInput } from "../types/course.js";

import type { ICourseRepository } from "../repositories/interfaces/course.repository.interface.js";

export class CourseService {
  constructor(private readonly courseRepository: ICourseRepository) {}

  async createCourse(input: CreateCourseInput): Promise<Course> {
    const title = input.title.trim();

    if (!title) {
      throw new Error("O título do curso é obrigatório.");
    }

    if (!Number.isFinite(input.price) || input.price <= 0) {
      throw new Error("O preço deve ser superior a zero.");
    }

    const existingCourse = await this.courseRepository.findByTitle(title);

    if (existingCourse) {
      throw new Error("Já existe um curso com este título.");
    }

    return this.courseRepository.create({
      title,
      price: input.price,
    });
  }
}
```

Observa que o Service:

- Não conhece `req`.
- Não conhece `res`.
- Não importa Express.
- Não utiliza Prisma.
- Não manipula directamente o array de cursos.

O Service conhece apenas o contrato do Repository e as regras necessárias para criar um curso.

### 6.5. Controller — `src/controllers/courses.controller.ts`

```typescript
import type { Request, Response, NextFunction } from "express";

import type { CreateCourseInput } from "../types/course.js";

import { CourseService } from "../services/courses.service.js";

export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  create = async (
    req: Request<{}, {}, CreateCourseInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const course = await this.courseService.createCourse(req.body);

      res.status(201).json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  };
}
```

O Controller recebe os dados do pedido e chama o Service.

Se ocorrer um erro, encaminha-o para o middleware global de erros que estudámos na Semana 03.

Nota: nesta primeira versão, os erros de negócio são lançados como `Error` genérico. Numa aula posterior vamos melhorar este mecanismo com erros próprios, códigos e mapeamento adequado para respostas HTTP.

### 6.6. Routes — `src/routes/courses.routes.ts`

```typescript
import { Router } from "express";

import { CourseRepository } from "../repositories/in-memory/course.repository.js";
import { CourseService } from "../services/courses.service.js";
import { CourseController } from "../controllers/courses.controller.js";

const coursesRouter = Router();

// Criar as dependências
const courseRepository = new CourseRepository();
const courseService = new CourseService(courseRepository);
const courseController = new CourseController(courseService);

// Declarar a rota
coursesRouter.post("/", courseController.create);

export default coursesRouter;
```

Este ficheiro cria as dependências e associa o Controller à rota.

Estamos a fazer a composição dos objectos manualmente. Este assunto será aprofundado quando estudarmos Dependency Injection.

### 6.7. Servidor — `src/server.ts`

```typescript
import express from "express";

import coursesRouter from "./routes/courses.routes.js";

const app = express();

app.use(express.json());

app.use("/courses", coursesRouter);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Rota não encontrada.",
  });
});

app.listen(4000, () => {
  console.log("Servidor disponível na porta 4000.");
});
```

### 6.8. Testar a aplicação

Executar:

```bash
npx tsx src/server.ts
```

Criar um curso:

```bash
curl -X POST http://localhost:4000/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js para Backend","price":15000}'
```

Resultado esperado:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Node.js para Backend",
    "price": 15000
  }
}
```

Testar um preço inválido:

```bash
curl -X POST http://localhost:4000/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Curso inválido","price":0}'
```

Testar título vazio:

```bash
curl -X POST http://localhost:4000/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"   ","price":15000}'
```

Testar duplicação:

```bash
curl -X POST http://localhost:4000/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js para Backend","price":15000}'
```

**Nota importante:** o Repository utilizado nesta aula guarda os dados em memória. Os dados desaparecem quando o processo Node.js termina. Além disso, esta implementação serve para aprendizagem e não garante protecção contra criações duplicadas concorrentes. Na persistência real, precisaremos de restrições adequadas na base de dados.

## 7. Análise do Funcionamento

### 7.1. O que acontece linha a linha quando criamos um curso?

Imagina que enviamos:

```http
POST /courses
```

Com:

```json
{
  "title": "Node.js para Backend",
  "price": 15000
}
```

O percurso é o seguinte:

```text
1. O cliente envia o pedido HTTP
             │
             ▼
2. Express recebe o pedido
             │
             ▼
3. coursesRouter identifica POST /
             │
             ▼
4. CourseController.create é executado
             │
             ▼
5. O Controller passa req.body ao Service
             │
             ▼
6. CourseService recebe os dados
             │
             ▼
7. O Service normaliza o título
             │
             ▼
8. O Service verifica as regras de negócio
             │
             ▼
9. O Service consulta o Repository
             │
             ▼
10. Repository procura o título
             │
             ▼
11. Se não existir, o Repository cria o curso
             │
             ▼
12. O Service recebe o curso criado
             │
             ▼
13. O Controller recebe o resultado
             │
             ▼
14. Express envia HTTP 201
```

### 7.2. Como funciona a comunicação entre as camadas?

Quando executamos:

```typescript
const course = await this.courseService.createCourse(req.body);
```

O Controller chama o método do Service.

Como o método é assíncrono, devolve uma Promise.

O `await` suspende a continuação daquela função assíncrona até a Promise ser resolvida ou rejeitada.

O Node.js pode continuar a processar outros trabalhos enquanto aguarda operações assíncronas.

Depois, quando o Service devolve o resultado, o Controller continua e constrói a resposta HTTP.

O mesmo acontece dentro do Service:

```typescript
const existingCourse = await this.courseRepository.findByTitle(title);
```

O Service aguarda o resultado do Repository antes de decidir se pode criar o curso.

### 7.3. Como o V8 e o Node.js gerem este processo?

O V8 executa o código JavaScript e gere a memória utilizada pelos objectos e estruturas criadas pela aplicação.

Neste exemplo temos:

- Objectos que representam os cursos.
- Um array que guarda os cursos.
- Instâncias de Repository, Service e Controller.
- Promises criadas pelas operações assíncronas.

O Node.js disponibiliza o runtime e as funcionalidades necessárias para executar a aplicação.

Embora os métodos do nosso Repository sejam `async`, isso não significa que estejam a executar operações reais de I/O.

O array em memória é acedido directamente pelo código JavaScript.

Utilizamos `async` para manter uma interface assíncrona que poderá ser substituída futuramente por operações reais de persistência.

Quando introduzirmos Prisma e PostgreSQL, as operações de consulta e gravação envolverão comunicação com a base de dados, e o comportamento de I/O será diferente.

### 7.4. Por que razão o Service não importa Express?

Porque as regras de negócio não devem depender do transporte HTTP.

Imagina que amanhã queremos criar um curso através de uma tarefa agendada.

Se o Service depender de `Request` e `Response`, teremos de simular objectos HTTP para executar uma operação que não precisa de HTTP.

Ao manter o Service independente, podemos chamar:

```typescript
await courseService.createCourse({
  title: "Curso de TypeScript",
  price: 12000,
});
```

Sem criar um pedido HTTP.

### 7.5. Potenciais estrangulamentos e armadilhas

**1. Colocar regras de negócio no Controller**

O Controller começa a crescer e diferentes entradas da aplicação podem acabar por duplicar regras.

Solução: transferir as regras para o Service.

**2. Colocar regras de negócio no Repository**

O Repository deve concentrar operações de acesso aos dados. Decisões sobre se uma operação é permitida pertencem normalmente ao Service.

**3. Fazer o Service depender de Express**

Isto cria acoplamento desnecessário com o transporte HTTP.

Solução: utilizar tipos e estruturas independentes do Express.

**4. Criar classes sem uma necessidade real**

Nem todo o método precisa de uma classe. O objectivo é separar responsabilidades, não aumentar artificialmente a quantidade de ficheiros.

**5. Confundir async com trabalho em background**

Uma função `async` devolve uma Promise, mas não significa que o código JavaScript seja automaticamente executado numa thread separada.

**6. Depender directamente de uma implementação concreta**

Se o Service depender de uma classe específica de Repository, substituir essa implementação poderá tornar-se mais difícil.

Nesta aula começamos a utilizar uma interface para definir o contrato. Mais tarde vamos aprofundar como isso se relaciona com o princípio DIP.

## 8. Exercícios Práticos Guiados (com Scaffolding)

### Exercício 1 — Criar um Service para consultar cursos

**Objectivo:** compreender como o Controller deixa de aceder directamente aos dados.

Tarefas:

1. Criar um método `findAll()` no contrato do Repository.
2. Implementar esse método no Repository em memória.
3. Criar um método `getAllCourses()` no Service.
4. Fazer o Service chamar o Repository.
5. Criar um método `index()` no Controller.
6. Associar o Controller a uma rota GET `/courses`.
7. Testar a resposta.

**Dica de arranque — Repository:**

```typescript
export interface ICourseRepository {
  findAll(): Promise<Course[]>;
}
```

**Dica de arranque — Service:**

```typescript
async getAllCourses(): Promise<Course[]> {
  // Pedir os cursos ao Repository
}
```

**Dica de arranque — Controller:**

```typescript
index = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  // Chamar o Service e devolver a resposta
};
```

Não coloques a lógica de consulta directamente no Controller.

### Exercício 2 — Refactorizar a regra de duplicação

**Objectivo:** compreender a diferença entre uma regra de negócio e uma operação de persistência.

Imagina que actualmente o Controller verifica se já existe um curso com determinado título.

Tarefas:

1. Retirar a verificação do Controller.
2. Colocar a decisão no Service.
3. Garantir que o Repository apenas procura o curso.
4. Fazer o Service impedir a criação de duplicados.
5. Encaminhar o erro para o middleware global.
6. Testar a criação de dois cursos com o mesmo título.

**Dica de arranque:**

```typescript
async createCourse(
  input: CreateCourseInput
): Promise<Course> {
  const existingCourse =
    await this.courseRepository.findByTitle(input.title);

  // Decidir o que fazer se já existir

  // Criar o curso se for permitido
}
```

**Pergunta de reflexão:** por que razão a verificação de duplicação é uma decisão do Service, enquanto a procura do título é uma operação do Repository?

## 9. Desafio Individual

### Desafio — Construir a camada de negócio de uma plataforma de vídeo-aulas

Pretende-se construir uma pequena funcionalidade de gestão de cursos utilizando Controller-Service-Repository.

Requisitos:

1. Criar um Repository com operações para:
   - Listar cursos.
   - Procurar curso por ID.
   - Procurar curso por título.
   - Criar curso.
2. Criar um Service que implemente:
   - Listagem de cursos.
   - Consulta de um curso.
   - Criação de cursos.
   - Validação do título.
   - Validação do preço.
   - Prevenção de títulos duplicados.
3. Criar um Controller responsável pelas respostas HTTP.
4. Criar as rotas correspondentes.
5. Manter o Repository independente do Express.
6. Garantir que o Service não manipula directamente o array de cursos.
7. Testar os casos de sucesso e de erro.

Estrutura sugerida:

```text
src/
│
├── controllers/
│   └── courses.controller.ts
│
├── services/
│   └── courses.service.ts
│
├── repositories/
│   ├── interfaces/
│   │   └── course.repository.interface.ts
│   │
│   └── in-memory/
│       └── course.repository.ts
│
├── routes/
│   └── courses.routes.ts
│
├── types/
│   └── course.ts
│
└── server.ts
```

**Antes de começar, responde:**

- Que responsabilidades pertencem ao Controller?
- Que decisões pertencem ao Service?
- Que operações pertencem ao Repository?
- O que aconteceria se amanhã substituíssemos o Repository em memória por um Repository com Prisma?

Não consultes a implementação completa imediatamente. Primeiro desenha o fluxo e tenta definir os contratos.

## 10. Aplicação no Projecto da Empresa

### Contexto: Plataforma de Vídeo-Aulas

Já trabalhámos no catálogo de cursos, nos filtros, na paginação defensiva e no tratamento global de erros.

Agora podemos começar a preparar a organização interna da funcionalidade.

Uma estrutura possível:

```text
src/
│
├── controllers/
│   ├── courses.controller.ts
│   └── lessons.controller.ts
│
├── services/
│   ├── courses.service.ts
│   └── lessons.service.ts
│
├── repositories/
│   ├── courses.repository.ts
│   └── lessons.repository.ts
│
├── routes/
│   ├── courses.routes.ts
│   └── lessons.routes.ts
│
└── server.ts
```

### Aplicações práticas

**Catálogo de cursos:**

- Controller recebe os parâmetros de pesquisa e paginação.
- Service aplica as regras e coordena a consulta.
- Repository executa a consulta à fonte de dados.

**Criação de cursos:**

- Controller recebe os dados.
- Service valida as regras de negócio.
- Repository persiste o curso.

**Gestão de aulas:**

- Service verifica se o curso associado à aula existe.
- Repository procura o curso e guarda a aula.
- Controller devolve a resposta adequada.

### Benefícios para a aplicação corporativa

- Redução do acoplamento entre HTTP e regras de negócio.
- Melhor organização da lógica de negócio.
- Reutilização de operações.
- Facilidade para testar Services sem criar pedidos HTTP.
- Preparação para integrar Prisma na Semana 05.
- Maior facilidade para substituir ou alterar a implementação de persistência.

**Nota:** não deves refactorizar toda a aplicação da empresa sem primeiro compreender a arquitectura existente. O objectivo é identificar uma funcionalidade pequena e aplicar o padrão de forma controlada. Não colar credenciais ou código confidencial nos apontamentos.

## 11. Dúvidas e Dificuldades

- **Dúvida:** Qual é a diferença entre uma regra de negócio e uma operação de acesso aos dados?
- **Esclarecimento:** A regra de negócio define o comportamento que a aplicação deve respeitar. O Repository executa operações para consultar ou persistir os dados necessários a esse comportamento.

- **Dúvida:** Por que razão o Service não deve conhecer `Request` e `Response`?
- **Esclarecimento:** Porque o Service deve poder executar as regras de negócio independentemente de a entrada ser um pedido HTTP, uma tarefa agendada ou outro módulo.

- **Dúvida:** O Repository deve decidir se um curso pode ser criado?
- **Esclarecimento:** Normalmente não. O Service toma essa decisão, enquanto o Repository disponibiliza operações de consulta e persistência.

- **Dúvida:** Por que razão utilizamos uma interface para o Repository?
- **Esclarecimento:** Para definir um contrato que descreve as operações necessárias sem obrigar o Service a conhecer a implementação concreta utilizada.

_Esta secção será actualizada com as dúvidas reais que surgirem durante a sessão._

## 12. O que Aprendi

Registar no final da sessão entre 3 e 5 ideias-chave:

- [ ] O Controller é responsável pela comunicação HTTP.
- [ ] O Service centraliza as regras de negócio.
- [ ] O Repository concentra as operações de acesso aos dados.
- [ ] O princípio SRP procura evitar que um componente acumule motivos diferentes para mudar.
- [ ] Separar as camadas permite substituir a implementação de persistência sem obrigar o Controller a conhecer os detalhes dessa alteração.

## 13. Critérios de Conclusão

- [ ] Todos os exemplos de código foram executados e compreendidos.
- [ ] O exercício prático foi concluído com sucesso.
- [ ] O desafio individual foi implementado.
- [ ] Consigo explicar a responsabilidade de cada camada sem consultar os apontamentos.
- [ ] Consigo identificar quando uma regra pertence ao Service e quando uma operação pertence ao Repository.
- [ ] Consigo explicar o princípio SRP através de um exemplo prático.
- [ ] O Service funciona sem depender de objectos do Express.
- [ ] Os conceitos foram documentados de forma clara.
