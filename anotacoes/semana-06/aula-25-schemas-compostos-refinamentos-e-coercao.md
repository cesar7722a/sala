# Aula 25 — Schemas Compostos, Refinamentos, Coerção e Transformações

- **Data:** A definir (Semana 06)
- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Para além dos campos individuais: composição de objectos e arrays, validações cruzadas entre campos, conversão segura de strings de URL para números (`z.coerce`) e transformações que entregam ao Service dados já normalizados.

## 2. Objectivos de Aprendizagem

- [x] Compor schemas com `z.object()`, `z.array()` e `z.enum()` e reutilizá-los entre rotas.
- [x] Escolher entre `.refine()`, `.superRefine()` e `.transform()` conforme o caso.
- [x] Aplicar `z.coerce.number()` a `req.query` sem aceitar valores `NaN` ou `Infinity`.
- [x] Implementar validações cruzadas (`minPrice <= maxPrice`, coerência entre campos).
- [x] Compreender o efeito de `.strict()`, `.strip()` e `.passthrough()` na defesa contra Mass Assignment.

## 3. Pré-requisitos

- Aula 24: `safeParse()`, `z.infer`, mensagens personalizadas.
- Conhecimento de `req.query` em Express 5 e dos filtros já existentes em `src/services/courses.service.ts:20-66`.

## 4. Explicação dos Conceitos

### 4.1 Composição e reutilização

Schemas são valores TypeScript normais: podem ser exportados, compostos e estendidos.

- `.extend({ ... })` cria um novo schema adicionando ou substituindo campos (ex.: `updateCourseBodySchema = createCourseBodySchema.partial()`).
- `.partial()` torna todos os campos opcionais — útil em `PATCH`.
- `.pick({ ... })` / `.omit({ ... })` derivam sub-contratos sem copiar código.
- `z.array(schema)` valida cada elemento; `.min(1)` impede listas vazias onde não fazem sentido.

### 4.2 `.refine()` vs `.superRefine()`

`.refine(predicate, { message, path })` exprime **uma** regra adicional e associá-la a um campo específico com `path` é opcional. Quando a regra depende de vários campos e pode gerar vários erros com localizações distintas, `.superRefine((data, ctx) => ...)` permite vários `ctx.addIssue({ code: "custom", path: [...], message })` numa única passagem.

Exemplo típico: `minPrice <= maxPrice` — o erro deve aparecer no campo `maxPrice` (ou em ambos), não como mensagem genérica do objecto.

### 4.3 Coerção é conveniência, não permissividade

`z.coerce.number()` aplica `Number(input)` **antes** da validação. Na prática:

| Entrada (`req.query`) | `Number(input)` | Resultado                           |
| --------------------- | --------------- | ----------------------------------- |
| `"10"`                | `10`            | válido                              |
| `""`                  | `0`             | passa `.int()`, falha `.positive()` |
| `"abc"`               | `NaN`           | falha `z.number()`                  |
| `"1e309"`             | `Infinity`      | falha `.finite()`                   |

Por isso, em parâmetros de paginação use sempre `z.coerce.number().int().finite().positive()` (ou `.min(1)`) e um `.max()` defensivo. Nunca confie apenas em `z.coerce.number()`.

### 4.4 Transformações e ordem de execução

`.transform(fn)` altera o valor de saída e, por isso, **o tipo inferido por `z.infer` muda**. Exemplo: `z.string().transform((s) => s.trim().toLowerCase())` produz `string`, mas `z.string().transform((s) => Number(s))` produz `number`. Transformações encadeadas executam-se na ordem em que aparecem, e validações posteriores aplicam-se ao valor já transformado.

### 4.5 Política de chaves desconhecidas

| Modificador         | Comportamento                      | Uso recomendado                                                 |
| ------------------- | ---------------------------------- | --------------------------------------------------------------- |
| _default_ (`strip`) | remove chaves não declaradas       | rotas de escrita: ignora campos extras sem quebrar clientes     |
| `.strict()`         | erro se houver chave não declarada | endpoints críticos, para detectar tentativas de Mass Assignment |
| `.passthrough()`    | mantém chaves não declaradas       | evitar; abre porta a campos não validados chegarem ao Service   |

## 5. Como Criar do Zero (Anatomia e Esqueleto Passo a Passo)

**Passo 1: O que importar e de onde vem**

```typescript
import { z } from "zod";
import { courseLevelSchema } from "./course.schema.js";
```

**Passo 2: O esqueleto mínimo funcional**

```typescript
export const listCoursesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(20).default(5),
});

export type ListCoursesQueryDTO = z.infer<typeof listCoursesQuerySchema>;
```

**Passo 3: Anatomia dos parâmetros e retornos**

- `z.coerce.number()` converte a string da query para número antes de validar.
- `.int().min(1).max(20)` impõe limites defensivos que substituem o `Math.min(20, Math.max(1, ...))` manual de `CoursesService`.
- `.default(1)` e `.default(5)` produzem valores aplicados mesmo quando a chave não existe na query.

**Passo 4: Padrão de uso comum**

```typescript
const parsed = listCoursesQuerySchema.safeParse(req.query);
// parsed.success === true  ⇒  parsed.data.page e parsed.data.limit são numbers
```

## 6. Exemplos de Código Completos

```typescript
// src/schemas/course-query.schema.ts
import { z } from "zod";
import { courseLevelSchema } from "./course.schema.js";

export const listCoursesQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    minPrice: z.coerce.number().finite().nonnegative().optional(),
    maxPrice: z.coerce.number().finite().nonnegative().optional(),
    level: courseLevelSchema.optional(),
    sortBy: z.enum(["createdAt", "title", "price"]).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    limit: z.coerce.number().int().min(1).max(20).default(5),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["maxPrice"],
        message: "O preço máximo não pode ser inferior ao preço mínimo.",
      });
    }
  });

export type ListCoursesQueryDTO = z.infer<typeof listCoursesQuerySchema>;
```

```typescript
// src/schemas/lesson.schema.ts
import { z } from "zod";

const isoDateString = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Data inválida.",
  })
  .transform((value) => new Date(value));

export const createLessonBodySchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    durationSeconds: z.coerce.number().int().min(60).max(21_600),
    order: z.coerce.number().int().nonnegative(),
    courseId: z.uuid(),
    availableFrom: isoDateString.optional(),
  })
  .strict();

export type CreateLessonDTO = z.infer<typeof createLessonBodySchema>;
// availableFrom é Date | undefined, não string | undefined
```

## 7. Análise do Funcionamento

- Em `listCoursesQuerySchema`, `sortBy` e `sortOrder` são **enums fechados**: um atacante não consegue injectar uma coluna arbitrária (`?sortBy=password`) nem uma directiva SQL, porque o valor só pode ser um dos três literais permitidos.
- `.strict()` na query rejeita parâmetros desconhecidos (ex.: `?orderBy=raw`), obrigando o cliente a respeitar o contrato documentado.
- `superRefine` executa-se **após** o objecto base ser válido: se `minPrice` for `"abc"`, a coerção falha primeiro e a regra cruzada nem corre, evitando comparações com `NaN`.
- Em `createLessonBodySchema`, `.transform()` converte `availableFrom` em `Date`: o Service recebe um valor já tipado e pronto para o Prisma (`DateTime`), sem repetir `new Date(...)` em vários sítios.
- **Armadilha:** `z.coerce.number()` aceita `""` como `0`. Em campos onde zero é inválido (ex.: `durationSeconds`), `.min(60)` bloqueia o caso; onde zero é válido (ex.: `page`), use `.min(1)`.

## 8. Exercícios Práticos Guiados (com Scaffolding)

1. **Exercício 1 (fixação):** Deriva `updateCourseBodySchema` a partir de `createCourseBodySchema` usando `.partial()`, garantindo que pelo menos um campo é enviado (dica: `.refine()` sobre `Object.keys(data).length`).
2. **Exercício 2 (caso de borda):** Cria `createReviewBodySchema` com `rating` (inteiro de 1 a 5), `comment` (5–500 caracteres) e `studentId`/`courseId` UUID, rejeitando comentários compostos apenas por espaços.

## 9. Desafio Individual

Constrói um schema `listLessonsQuerySchema` para `GET /api/v1/courses/:courseId/lessons` com `page`, `limit` (máximo 50), `sortBy` limitado a `"order" | "durationSeconds" | "createdAt"` e `sortOrder` limitado a `"asc" | "desc"`. Testa pelo menos 6 entradas inválidas e confirma o `path` de cada erro.

## 10. Aplicação no Projecto da Empresa

- Compara os limites defensivos de `src/services/courses.service.ts:36-37` com os de `listCoursesQuerySchema`: o que ganhamos ao movê-los para o schema?
- Lista os campos de `Lesson` em `prisma/schema.prisma:45-57` e identifica qual deveria ser coerção vs. transformação.

## 11. Dúvidas e Dificuldades

- **Dúvida:**
- **Esclarecimento:**

## 12. O que Aprendi

- [x] `.refine()` para uma regra; `.superRefine()` para regras cruzadas com `path` específico.
- [x] `z.coerce` converte antes de validar: sempre acompanhar de `.int().finite().min()/max()`.
- [x] `.transform()` altera o valor e o tipo inferido por `z.infer`.
- [x] Enums fechados protegem contra ordenação/injecção via query string.

## 13. Critérios de Conclusão

- [x] Todos os exemplos de código foram executados e compreendidos.
- [x] Os exercícios práticos e o desafio individual foram concluídos.
- [x] Os conceitos foram documentados de forma clara.
