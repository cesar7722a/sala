# Aula 22 — PostgreSQL, Modelação Relacional e Introdução ao Prisma ORM

- **Data:** 2026-12-14 (Segunda-feira)
- **Semana:** Semana 05 — Bases de Dados Relacionais e ORM (PostgreSQL & Prisma)
- **Duração da Sessão:** 90 minutos (15 min fecho da Semana 04 & transição | 25 min teoria PostgreSQL & `schema.prisma` | 40 min setup prático Docker + Prisma + primeira migração | 10 min fecho e registo)
- **Objectivo Central:** Substituir ficheiros JSON por uma base de dados relacional profissional (**PostgreSQL**), compreender chaves primárias/estrangeiras e relações `1:N`, inicializar o **Prisma ORM** e executar a primeira migração determinística (`prisma migrate dev`).

---

## 1. Por que abandonar ficheiros JSON em Produção?

Na Semana 04 criaste o [`FileStorageCoursesRepository`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/src/repositories/file/courses.file.repository.ts#L6-L61). Foi fantástico para aprender **DIP**, mas ficheiros JSON têm limites graves em produção:
1. **Concorrência (Race Conditions):** Se dois utilizadores comprarem/criarem cursos ao mesmo milissegundo, duas chamadas `writeFileSync` podem sobrescrever dados uma da outra!
2. **Consultas lentas:** Para filtrar 100.000 cursos, o Node.js teria de carregar o ficheiro JSON inteiro para a RAM.
3. **Sem Integridade Referencial:** Nada impede gravar uma aula com `courseId: "99999"` inexistente se alguém editar o ficheiro manualmente.

O **PostgreSQL** resolve tudo isto com índices em disco, concorrência ACID e chaves estrangeiras (*Foreign Keys*), e o **Prisma ORM** gera um cliente TypeScript 100% tipado a partir do nosso `schema.prisma`!

---

## 2. "Como Criar do Zero" — Passo a Passo Completo

### Passo 1: Subir o PostgreSQL com Docker (`docker-compose.yml`)
Na raiz do projecto, criamos um `docker-compose.yml` para ter uma base de dados isolada e reproduzível:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: videoplatform_postgres
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres_dev_password
      POSTGRES_DB: videoplatform_db
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

E no ficheiro `.env`:
```env
DATABASE_URL="postgresql://postgres:postgres_dev_password@localhost:5432/videoplatform_db?schema=public"
```

Para arrancar a base de dados:
```bash
docker compose up -d
```

### Passo 2: Instalar e Inicializar o Prisma ORM
```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init
```
Isto cria a pasta `prisma/` com o ficheiro `prisma/schema.prisma`.

### Passo 3: Anatomia do `prisma/schema.prisma` (Plataforma de Vídeo-Aulas)
Um `schema.prisma` tem 3 blocos principais:
1. **`generator client`**: indica ao Prisma para gerar o código TypeScript (`@prisma/client`).
2. **`datasource db`**: liga ao PostgreSQL usando `env("DATABASE_URL")`.
3. **`model`**: define cada tabela e as suas relações!

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Instructor {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  courses   Course[]
  createdAt DateTime @default(now()) @map("created_at")

  @@map("instructors")
}

model Course {
  id           String     @id @default(uuid())
  title        String     @unique
  price        Int
  instructorId Int        @map("instructor_id")
  instructor   Instructor @relation(fields: [instructorId], references: [id])
  lessons      Lesson[]
  createdAt    DateTime   @default(now()) @map("created_at")

  @@map("courses")
}

model Lesson {
  id              String   @id @default(uuid())
  title           String
  durationMinutes Int      @map("duration_minutes")
  courseId        String   @map("course_id")
  course          Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)
  createdAt       DateTime @default(now()) @map("created_at")

  @@map("lessons")
}
```

### Passo 4: Comandos Essenciais da CLI do Prisma
- **Criar e aplicar uma migração (gera SQL versionado em `prisma/migrations/`):**
  ```bash
  npx prisma migrate dev --name init_schema
  ```
- **Regenerar o cliente TypeScript após alterar o schema:**
  ```bash
  npx prisma generate
  ```
- **Abrir a interface visual da base de dados no navegador:**
  ```bash
  npx prisma studio
  ```

---

## 3. Pontos Críticos de Atenção

- **`@id @default(uuid())` vs `@default(autoincrement())`:** UUIDs são strings aleatórias seguras para expor em URLs (`/courses/a1b2...`), enquanto `autoincrement()` gera `1, 2, 3...`.
- **`@map` e `@@map`:** No TypeScript escrevemos `camelCase` (`instructorId`, `Course`), mas no PostgreSQL é convenção usar `snake_case` e plural (`instructor_id`, `courses`). O `@map` faz a ponte automática!
- **Nunca edites migrações já aplicadas em produção:** Cria sempre uma nova migração com `prisma migrate dev --name <descricao>`.

---

## 4. Critérios de Conclusão da Aula 22

- [ ] Container PostgreSQL a correr via Docker na porta `5432`.
- [ ] `DATABASE_URL` configurada no `.env` e testada.
- [ ] Prisma instalado e `prisma/schema.prisma` modelado com relações `1:N`.
- [ ] Primeira migração aplicada com `npx prisma migrate dev --name init_schema`.
- [ ] Registos de teste inseridos e visualizados no `npx prisma studio`.
