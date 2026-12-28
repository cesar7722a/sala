# Aula 24 — Validação nas Fronteiras da API e Primeiros Schemas com Zod

- **Data:** A definir (Semana 06)
- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Por que razão o Backend nunca confia nos dados recebidos do cliente e como construir o primeiro contrato de validação em _runtime_ com Zod, inferindo tipos TypeScript a partir do próprio schema.

## 2. Objectivos de Aprendizagem

- [x] Explicar a diferença entre validação em tempo de compilação (TypeScript) e validação em _runtime_ (Zod).
- [x] Identificar a fronteira de confiança de uma API REST (`body`, `query`, `params`, `headers`).
- [x] Criar schemas Zod com mensagens de erro personalizadas em português.
- [x] Utilizar `safeParse()` e `parse()` com discernimento e inferir DTOs com `z.infer<typeof schema>`.
- [x] Integrar um schema no fluxo `Controller → Service` da Plataforma de Vídeo-Aulas sem duplicar tipos manualmente.

## 3. Pré-requisitos

- Conhecimentos de TypeScript estrito (`strict: true`, _type guards_, uniões discriminadas) e Express 5 (Semana 03).
- Padrão Controller-Service-Repository, DTOs e `AppError` (Semana 04).
- Modelo `Course` com `price Decimal`, `level CourseLevel` e `instructorId String` em `prisma/schema.prisma` (Semana 05).
- Dependência `zod` instalada no projecto (`npm install zod`); durante a Semana 6 trabalhamos com a API moderna do Zod (v4), assinalando quando uma forma é equivalente à v3.

## 4. Explicação dos Conceitos

### 4.1 A fronteira de confiança

O TypeScript desaparece após a compilação: `req.body` chega ao Express como `any` (ou `unknown`), proveniente de um JSON externo que qualquer cliente pode manipular. Uma anotação de tipo como `const dto: CreateCourseDTO = req.body` **não valida nada** — apenas convence o compilador.

Todo o dado que cruza a fronteira HTTP deve ser tratado como hostil até prova em contrário:

| Origem        | Exemplo de risco                                               | Validação necessária                                |
| ------------- | -------------------------------------------------------------- | --------------------------------------------------- |
| `req.body`    | `price: "abc"`, `price: -50`, campos extra `isPublished: true` | Tipos, intervalos, lista branca de campos           |
| `req.query`   | `limit=999999999`, `page=-1`, `orderBy=id; DROP TABLE`         | Coerção, limites, enum de ordenação                 |
| `req.params`  | `id=../../etc/passwd`, UUID malformado                         | Formato UUID/identificador                          |
| `req.headers` | `x-admin-key` ausente ou inválido                              | Presença e formato (autenticação nas Semanas 07–08) |

### 4.2 O ciclo de um schema Zod

Um schema é uma **descrição executável do contrato**:

1. **Declaração** — `z.object({ ... })` descreve forma, tipos e restrições.
2. **Validação** — `schema.safeParse(input)` devolve sempre um resultado:
   - `{ success: true, data }` com `data` já tipado, limpo e transformado;
   - `{ success: false, error }` com `error.issues` (cada issue contém `path`, `code`, `message`).
3. **Inferência** — `export type CreateCourseDTO = z.infer<typeof createCourseBodySchema>` elimina a duplicação entre schema e tipo TypeScript.

`schema.parse(input)` lança `ZodError` em caso de falha; `safeParse()` nunca lança e é a forma preferida em middlewares, porque permite controlar o status e o formato da resposta sem excepções inesperadas.

### 4.3 Por que _single source of truth_?

Se o DTO for escrito à mão e o schema também, qualquer alteração (ex. tornar `description` opcional) exige duas edições e abre margem para divergência. Com `z.infer`, o schema é a única fonte de verdade: mudar o schema actualiza automaticamente o tipo em todo o projecto.

## 5. Como Criar do Zero (Anatomia e Esqueleto Passo a Passo)

**Passo 1: O que importar e de onde vem**

```typescript
import { z } from "zod";
```

**Passo 2: O esqueleto mínimo funcional**

```typescript
import { z } from "zod";

export const createCourseBodySchema = z.object({
  title: z.string(),
});

export type CreateCourseDTO = z.infer<typeof createCourseBodySchema>;
```

**Passo 3: Anatomia dos parâmetros e retornos**

- `z.object({...})` — por defeito **remove** chaves não declaradas (_strip_), o que já bloqueia Mass Assignment no corpo; `.strict()` torna chaves desconhecidas um erro explícito.
- `z.string().min(3).max(120)` — encadeia restrições; cada uma pode receber `{ message: "..." }`.
- `z.uuid()` — valida o formato UUID (no Zod v3 equivalente: `z.string().uuid()`).
- `z.number().positive()` — rejeita `NaN`, `Infinity`, zero e negativos.
- `z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"])` — espelha o enum `CourseLevel` do Prisma.
- `z.infer<typeof schema>` — extrai o tipo estático do schema.

**Passo 4: Padrão de uso comum**

```typescript
const result = createCourseBodySchema.safeParse(req.body);
if (!result.success) {
  // O middleware da Aula 26 tratará isto; por agora, apenas inspeccionamos
  console.log(result.error.issues);
  return;
}
const dto: CreateCourseDTO = result.data;
```

## 6. Exemplos de Código Completos

```typescript
// src/schemas/course.schema.ts
import { z } from "zod";

export const courseLevelSchema = z.enum([
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
]);

export const createCourseBodySchema = z
  .object({
    title: z
      .string({ message: "O título é obrigatório e deve ser texto." })
      .trim()
      .min(3, { message: "O título deve ter pelo menos 3 caracteres." })
      .max(120, { message: "O título não pode ultrapassar 120 caracteres." }),
    description: z
      .string()
      .trim()
      .max(1000, {
        message: "A descrição não pode ultrapassar 1000 caracteres.",
      })
      .optional(),
    price: z
      .number({ message: "O preço deve ser um número." })
      .positive({ message: "O preço deve ser maior que zero." })
      .max(9999.99, { message: "O preço máximo é 9999.99." }),
    instructorId: z.uuid({
      message: "O identificador do instrutor é inválido.",
    }),
    level: courseLevelSchema.default("BEGINNER"),
  })
  .strict();

export type CreateCourseDTO = z.infer<typeof createCourseBodySchema>;
```

```typescript
// Exemplo de consumo em um script de verificação (sem Express)
import { createCourseBodySchema } from "./schemas/course.schema.js";

const entrada = {
  title: "  Node.js Backend  ",
  description: "  Do Event Loop ao PostgreSQL  ",
  price: 49.9,
  instructorId: "5f4c1b9a-8b12-4f1e-9c7d-2a6f0e1b3c44",
  isPublished: true, // campo não declarado: removido pelo .strict()/strip
};

const resultado = createCourseBodySchema.safeParse(entrada);

if (!resultado.success) {
  for (const issue of resultado.error.issues) {
    console.log(`${issue.path.join(".")}: ${issue.message}`);
  }
} else {
  console.log(resultado.data);
  // { title: "Node.js Backend", description: "Do Event Loop ao PostgreSQL",
  //   price: 49.9, instructorId: "...", level: "BEGINNER" }
}
```

## 7. Análise do Funcionamento

- `.trim()` é uma **transformação**: corre antes das validações de comprimento seguintes, pelo que `"  ab  "` falha `.min(3)` depois de aparado.
- `.default("BEGINNER")` faz com que `level` seja opcional na entrada mas **obrigatório e tipado** em `CreateCourseDTO` (`"BEGINNER" | "INTERMEDIATE" | "ADVANCED"`).
- `.strict()` faz com que `isPublished: true` no exemplo gere um erro em vez de ser silenciosamente ignorado — útil para detectar clientes que tentam publicar um curso sem autorização (Mass Assignment).
- `resultado.error.issues` é a estrutura estável para construir um mapa `campo → mensagens`, independentemente da versão do Zod (`error.flatten()` existe na v3; na v4 prefira `z.flattenError(error)` ou percorrer `issues`).
- **Atenção ao `price`:** no Prisma, `Course.price` é `Prisma.Decimal` (`@db.Decimal(10, 2)`). O schema valida `number`; a conversão para `Decimal` pertence à camada de repositório, não à de validação de entrada.

## 8. Exercícios Práticos Guiados (com Scaffolding)

1. **Exercício 1 (fixação):** Cria `createInstructorBodySchema` em `src/schemas/instructor.schema.ts` para `name` (obrigatório, 3–80 caracteres) e `email` (formato válido), com mensagens em português e `z.infer`.
2. **Exercício 2 (caso de borda):** Adiciona a um schema existente um campo `description` opcional e verifica com `safeParse()` a diferença entre omitir o campo e enviar `description: null`.

## 9. Desafio Individual

Modela um schema `createLessonBodySchema` para `Lesson` (`title`, `durationSeconds` inteiro positivo, `order` inteiro não negativo, `courseId` UUID) e escreve um pequeno script que imprime, para cada entrada inválida, o `path` e a `message` correspondentes. Não consultes a solução antes de tentares.

## 10. Aplicação no Projecto da Empresa

- Inspecciona `src/routes/courses.routes.ts` e `src/controllers/courses.controller.ts`: identifica que campos de `req.body` aceites hoje não têm validação em _runtime_.
- Compara `CreateCourseDTO` em `src/types/course.types.ts` com o schema criado nesta aula: que divergências encontras?
- _(Não registar credenciais nem código confidencial da empresa neste repositório.)_

## 11. Dúvidas e Dificuldades

- **Dúvida:**
- **Esclarecimento:**

## 12. O que Aprendi

- [x] Fronteira de confiança: TypeScript não valida dados externos em _runtime_.
- [x] `safeParse()` devolve `{ success, data }` ou `{ success: false, error.issues }`.
- [x] `z.infer<typeof schema>` elimina a duplicação entre contrato e tipo.
- [x] `.strict()` / _strip_ protegem contra campos não autorizados.

## 13. Critérios de Conclusão

- [x] Todos os exemplos de código foram executados e compreendidos.
- [x] Os exercícios práticos e o desafio individual foram concluídos.
- [x] Os conceitos foram documentados de forma clara.
