# Tarefas Diárias — Aula 25: Schemas Compostos, Refinamentos, Coerção e Transformações

- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Objectivo:** Treinar composição de schemas, validações cruzadas, `z.coerce` e `.transform()`.
- **Regra:** marca `[x]` apenas depois de executares o código e verificado o resultado.

---

# 🟢 Nível 1 — Fundamentos (1–5)

## Tarefa 01 — Array de strings

**Objectivo:** Validar listas com `z.array()`.

**Enunciado:** Cria `tagsSchema = z.array(z.string().trim().min(1)).min(1).max(10)` e testa `[]`, `["  ", "node"]` e `["backend", "typescript"]`.

const tagSchema = z.array(z.string().trim().min(1)).min(1).max(10);

const result = tagSchema.safeParse([]);

if (!result.success) {
console.log(result.error.issues);
}

console.log(result.data);

1- [
{
origin: 'array',
code: 'too_small',
minimum: 1,
inclusive: true,
path: [],
message: 'Too small: expected array to have >=1 items'
}
]
undefined

[
{
origin: 'string',
code: 'too_small',
minimum: 1,
inclusive: true,
path: [ 0 ],
message: 'Too small: expected string to have >=1 characters'
}
]
undefined

[ 'backend', 'typescript' ]

- [x] Concluído

## Tarefa 02 — `.partial()` para `PATCH`

**Objectivo:** Derivar um schema de actualização.

**Enunciado:** A partir de `createCourseBodySchema`, deriva `updateCourseBodySchema` com `.partial()` e escreve o tipo inferido.

const updateCourseBodySchema = courseSchema.partial()

- [x] Concluído

## Tarefa 03 — Comportamento de `z.coerce.number()`

**Objectivo:** Prever a conversão antes da validação.

**Enunciado:** Testa `z.coerce.number().safeParse` com `"42"`, `""`, `"abc"` e `"1e309"`; anota o resultado de cada um antes de executar.

**Dica de arranque:**`Number("") === 0`, `Number("abc") === NaN`, `Number("1e309") === Infinity`.

{ success: true, data: 42 }
{ success: true, data: 0 }
{ success: false, error: [Getter/Setter] }
{ success: false, error: [Getter/Setter] }

- [x] Concluído

## Tarefa 04 — Limites defensivos de `limit`

**Objectivo:** Proteger a paginação.

**Enunciado:** Define `limitSchema = z.coerce.number().int().min(1).max(20).default(5)` e testa `undefined`, `"10"`, `"0"`, `"21"` e `"2.5"`.
const limitSchema = z.coerce.number().int().min(1).max(20).default(5);

const result = limitSchema.safeParse(undefined);

if (!result.success) {
console.log(result.error.issues);
}

console.log(result.data);

5 = undefned
10=10
[
{
origin: 'number',
code: 'too_small',
minimum: 1,
inclusive: true,
path: [],
message: 'Too small: expected number to be >=1'
}
] = 0

[
{
origin: 'number',
code: 'too_big',
maximum: 20,
inclusive: true,
path: [],
message: 'Too big: expected number to be <=20'
}
] = 21
undefined

[
{
expected: 'int',
format: 'safeint',
code: 'invalid_type',
path: [],
message: 'Invalid input: expected int, received number'
}
] 2.5
undefined

- [x] Concluído

## Tarefa 05 — Primeiro `.refine()`

**Objectivo:** Adicionar uma regra de negócio simples.

**Enunciado:** Cria `durationSchema = z.coerce.number().int().refine((n) => n >= 60, { message: "A aula deve durar pelo menos 60 segundos." })` e testa `30` e `600`.

const durationSchema = z.coerce
.number()
.int()
.refine((n) => n >= 60, {
message: "A aula deve durar pelo menos 60 segundos.",
});

const result = durationSchema.safeParse(30);

if (!result.success) {
console.log(result.error.issues);
}

console.log(result.data);

[
{
code: 'custom',
path: [],
message: 'A aula deve durar pelo menos 60 segundos.'
}
]
undefined

600 = 600

- [x] Concluído

---

# 🟡 Nível 2 — Aplicação (6–10)

## Tarefa 06 — `.superRefine()` entre dois campos

**Objectivo:** Associar o erro ao campo certo.

**Enunciado:** Cria `priceRangeSchema` com `minPrice` e `maxPrice` opcionais e usa `.superRefine()` para adicionar um erro em `path: ["maxPrice"]` quando `minPrice > maxPrice`.

**Dica de arranque:** `ctx.addIssue({ code: "custom", path: ["maxPrice"], message: "..." })`.

const priceSchema = z
.preprocess(
(valor) => (valor === "" ? undefined : valor),
z.number().nonnegative(),
)
.optional();

const priceRangeSchema = z
.object({
minPrice: priceSchema,
maxPrice: priceSchema,
})
.superRefine((data, ctx) => {
if (
data.minPrice !== undefined &&
data.maxPrice !== undefined &&
data.minPrice > data.maxPrice
) {
ctx.addIssue({
code: "custom",
path: ["maxPrice"],
message: "O maxprice deve ser maior ou igual a minPrice",
});
}
});

- [x] Concluído

## Tarefa 07 — `.transform()` para `Date`

**Objectivo:** Entregar dados já convertidos ao Service.

**Enunciado:** Cria `isoDateSchema` que valide uma string ISO e a transforme em `Date`; confirma que `z.infer<typeof isoDateSchema>` é `Date`.

- [x] Concluído

## Tarefa 08 — Política de chaves desconhecidas

**Objectivo:** Comparar as três estratégias.

**Enunciado:** Aplica o objecto `{ title: "Curso", isPublished: true }` a um schema sem `.strict()` (strip padrão), a um com `.strict()` e a um com `.passthrough()`; regista as três saídas.

- [x] Concluído

## Tarefa 09 — Enum de ordenação

**Objectivo:** Bloquear ordenação arbitrária via query.

**Enunciado:** Define `sortBySchema = z.enum(["createdAt", "title", "price"])` e `sortOrderSchema = z.enum(["asc", "desc"])`, testando `"email"` como entrada inválida.

- [x] Concluído

## Tarefa 10 — Schema de `Lesson`

**Objectivo:** Validar a criação de uma aula.

**Enunciado:** Cria `createLessonBodySchema` com `title` (3–120), `durationSeconds` (coerção, inteiro 60–21600), `order` (inteiro >= 0) e `courseId` (UUID), com `.strict()`.

**Dica de arranque:** ver `model Lesson` em `prisma/schema.prisma:45-57`.

- [x] Concluído

---

# 🔴 Nível 3 — Contexto Corporativo (11–15)

## Tarefa 11 — Query de listagem de aulas

**Objectivo:** Validar `GET /api/v1/courses/:courseId/lessons`.

**Enunciado:** Cria `listLessonsQuerySchema` com `page` (default 1), `limit` (default 10, máx. 50), `sortBy` (`"order" | "durationSeconds" | "createdAt"`) e `sortOrder` (`"asc" | "desc"`), com `.strict()`.

- [x] Concluído

## Tarefa 12 — Schema de `Review`

**Objectivo:** Combinar validação de intervalo, texto e relações.

**Enunciado:** Cria `createReviewBodySchema` com `rating` (inteiro 1–5), `comment` (5–500, sem ser só espaços), `studentId` e `courseId` (UUID), usando `.superRefine()` para o comentário.

const createReviewBodySchema = z
.object({
rating: z.int().min(1).max(5),
comment: z.preprocess(
(valor) => (valor === "" ? undefined : valor),
z.string().trim().min(5).max(500),
),
studentId: z.uuid(),
courseId: z.uuid(),
})
.superRefine((data, ctx) => {
if (data.comment.length > 501 || data.comment.length < 5) {
ctx.addIssue({
code: "custom",
path: ["comment"],
message: "comment nao deve ter menos de 5 ou maior de 500 caracteres",
});
}
});

- [x] Concluído

## Tarefa 13 — `PATCH` obrigando a pelo menos um campo

**Objectivo:** Evitar actualizações vazias.

**Enunciado:** Deriva `updateLessonBodySchema` com `.partial()` e adiciona `.refine((data) => Object.keys(data).length > 0, { message: "..." })`.

- [x] Concluído

## Tarefa 14 — Ordem das transformações

**Objectivo:** Verificar o tipo inferido após encadeamento.

**Enunciado:** Cria `z.string().trim().transform((s) => Number(s)).refine((n) => n > 0)` e documenta o tipo inferido e a ordem em que cada passo executa.

- [x] Concluído

## Tarefa 15 — Schema de `Enrollment`

**Objectivo:** Reflectir a chave composta do Prisma.

**Enunciado:** Cria `createEnrollmentBodySchema` com `courseId` e `studentId` UUID e explica por que `@@unique([courseId, studentId])` em `prisma/schema.prisma:97` torna a validação de duplicados uma responsabilidade partilhada com a base de dados.

A ideia principal: o Zod valida a estrutura dos dados antes de chegar à base de dados, enquanto o Prisma e a base de dados garantem que os dados respeitam as regras de integridade, incluindo a unicidade.

- [x] Concluído
