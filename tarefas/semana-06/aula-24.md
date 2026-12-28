# Tarefas Diárias — Aula 24: Validação em _Runtime_ e Primeiros Schemas com Zod

- **Semana:** Semana 06 — Validação de Dados e Tratamento Consistente de Erros
- **Objectivo:** Fixar a sintaxe base do Zod, `safeParse()`, mensagens personalizadas e inferência de DTOs.
- **Regra:** marca `[x]` apenas depois de executares o código e verificado o resultado.

---

# 🟢 Nível 1 — Fundamentos (1–5)

## Tarefa 01 — Instalação e import

**Objectivo:** Disponibilizar o Zod no projecto.

**Enunciado:** Executa `npm install zod` e confirma `import { z } from "zod";` num ficheiro `.ts` sem erro de compilação. Explica com uma frase o que acontece se o import falhar.

- [x] Concluído

## Tarefa 02 — Primeiro schema de texto

**Objectivo:** Criar uma restrição de comprimento com mensagem própria.

**Enunciado:** Define `titleSchema = z.string().min(3, { message: "..." }).max(120, { message: "..." })` com mensagens em português.

**Dica de arranque:** `import { z } from "zod";`

- [x] Concluído

## Tarefa 03 — Inferência de tipo

**Objectivo:** Verificar `z.infer`.

**Enunciado:** Infere `export type CourseTitle = z.infer<typeof titleSchema>` e confirma que é atribuível a `string` mas não a `number`.

- [x] Concluído

## Tarefa 04 — `safeParse()` com sucesso e falha

**Objectivo:** Inspeccionar a forma do resultado.

**Enunciado:** Chama `titleSchema.safeParse("Node.js")` e `titleSchema.safeParse("ab")` e imprime `success` e, na falha, `error.issues[0].message`.

- [x] Concluído

## Tarefa 05 — `parse()` vs `safeParse()`

**Objectivo:** Saber quando cada um lança excepção.

**Enunciado:** Executa `titleSchema.parse("ab")` dentro de `try/catch` e regista o nome da excepção apanhada; explica a diferença face a `safeParse()`.
o parce devolve o objecto se for sucesso e se tiver um erro delvove um excepcao ZodError ja o safeParce retorna um resultado que podemos analizar

- [x] Concluído

---

# 🟡 Nível 2 — Aplicação (6–10)

## Tarefa 06 — Schema de `Instructor`

**Objectivo:** Combinar vários campos com regras distintas.

**Enunciado:** Cria `createInstructorBodySchema` com `name` (3–80 caracteres) e `email` (formato de e-mail válido), ambos com mensagens personalizadas.

**Dica de arranque:** `z.string().min(3)` e `z.email()` (Zod v4) ou `z.string().email()` (v3).

`import { z } from "zod";

const instructorBodySchemaDTO = z
.object({
nome: z
.string({ message: "O nome deve ser uma string" })
.trim()
.min(3, { message: "o nome ceve ter no minimo tres caracteres" }),
email: z.email({ message: "Deve ser uma email valido" }),
})
.strict();

export type InstructorDTO = z.infer<typeof instructorBodySchemaDTO>;
`

- [x] Concluído

## Tarefa 07 — Ordem de `.trim()`

**Objectivo:** Compreender transformação antes de validação.

**Enunciado:** Testa `z.string().trim().min(3)` com `"  Ab  "` e `"  Ana  "` e explica por que o primeiro falha.

o primiero valia porque nao cumpri com a quantidade minima de caracteres.

- [x] Concluído

## Tarefa 08 — `optional()`, `nullable()` e `default()`

**Objectivo:** Distinguir os três modificadores.

**Enunciado:** Cria três schemas com um campo `description` usando cada modificador e escreve o tipo inferido por `z.infer` para cada um.
optional torna um campo opcional isso quer dizer que um campo pode estar como nao estar
nullable() diz que um campo pode receber null mas nao o torna opcional
default() definir um valor para um campo

- [x] Concluído

## Tarefa 09 — Validação de UUID

**Objectivo:** Validar identificadores do Prisma.

**Enunciado:** Testa `z.uuid()` (ou `z.string().uuid()` na v3) com um UUID válido de `courses`, `"abc"` e `""`.

**Dica de arranque:** o `id` de `Course` em `prisma/schema.prisma:28` é `@default(uuid())`.

- [x] Concluído

## Tarefa 10 — Enum de nível

**Objectivo:** Espelhar um enum do Prisma no Zod.

**Enunciado:** Define `courseLevelSchema = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"])` e testar `"EXPERT"` como entrada inválida.

**Dica de arranque:** consulta `enum CourseLevel` em `prisma/schema.prisma:10-14`.

- [x] Concluído

---

# 🔴 Nível 3 — Contexto Corporativo (11–15)

## Tarefa 11 — Schema completo de criação de curso

**Objectivo:** Reunir todos os campos num contrato de escrita.

**Enunciado:** Cria `createCourseBodySchema` com `title` (3–120), `description` (opcional, máx. 1000), `price` (número positivo, máx. 9999.99), `instructorId` (UUID) e `level` (`courseLevelSchema` com default `BEGINNER`), usando `.strict()`.

- [x] Concluído

## Tarefa 12 — Mapa de `issues`

**Objectivo:** Preparar o formato de erro da Aula 26.

**Enunciado:** Com uma entrada inválida que falhe em pelo menos 3 campos, percorre `error.issues` e imprime `issue.path.join(".")` seguido de `issue.message`.

- [x] Concluído

## Tarefa 13 — Comparar com o DTO actual

**Objectivo:** Detectar divergências entre contrato escrito à mão e schema.

**Enunciado:** Abre `src/types/course.types.ts` e lista as diferenças entre `CreateCourseDTO` e o schema da Tarefa 11 (atenção ao tipo de `price` e aos campos opcionais).

o maio dos problemas é que o contrato escrito a mao pode não acompanhar o shema e nos schemas temos restricões de campos caracteres minimos e maximos para cada campo

- [x] Concluído

## Tarefa 14 — Bloqueio de Mass Assignment

**Objectivo:** Confirmar que `.strict()` protege a criação.

**Enunciado:** Testa `createCourseBodySchema.safeParse({ ...dadosValidos, isPublished: true })` e regista o `path` do erro produzido.
{
code: 'unrecognized_keys',
keys: [ 'isPublished' ],
path: [],
message: 'Unrecognized key: "isPublished"'
}

- [x] Concluído

## Tarefa 15 — Pequeno harness de validação

**Objectivo:** Criar um hábito de verificação repetível.

**Enunciado:** Escreve duas funções auxiliares `expectValid(schema, input)` e `expectInvalid(schema, input)` que usam `safeParse` e lançam erro apenas se o resultado for inesperado; aplica-as a 4 casos de `createCourseBodySchema`.

import { z } from "zod";

const courseSchema = z
.object({
title: z.string(),
price: z.number("deve ser um numero"),
instructorId: z.uuid().trim().min(6),
})
.strict();

const input = {
title: "node js",
price: "12345",
instructorId: "qw949209230932",
isPublished: true,
};

function expectValid(schema, input) {
const result = schema.safeParse(input);

if (!result.success) {
console.log(result.error.issues);
result.error.issues.forEach((issue) => {
console.log(`${issue.path.join(".")}: ${issue.message}`);
});
return result.error.issues;
}

return result.data;
}

console.log(expectValid(courseSchema, input));

- [x] Concluído
