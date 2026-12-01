# Tarefas Diárias — Aula 18

## Semana 04: Hierarquia de Erros Customizados e Middleware Global

**Tema:** AppError, erros especializados e tratamento global de excepções  
**Quantidade:** 15 exercícios

### Nível 1 — Fundamentos (1–5)

**Exercício 01 — Criar uma classe AppError**

Implementa uma classe `AppError` que estende `Error`.

Requisitos:

- Receber uma mensagem.
- Receber um `statusCode`, com valor padrão 400.
- Definir `isOperational = true`.
- Preservar correctamente o nome e a stack trace.

**Exercício 02 — Criar NotFoundError**

Implementa uma classe `NotFoundError` que herda de `AppError`.

Requisitos:

- Receber apenas a mensagem.
- Definir internamente o status 404.
- Não repetir propriedades herdadas.

**Exercício 03 — Criar UnauthorizedError e ConflictError**

Implementa as duas classes.

Requisitos:

- `UnauthorizedError`: 401.
- `ConflictError`: 409.
- Ambas devem herdar de `AppError`.

**Exercício 04 — Verificar a herança**

Cria instâncias das três classes e verifica:

- `instanceof AppError`;
- `instanceof Error`;
- `name`;
- `message`;
- `statusCode`;
- `isOperational`.

Explica por que razão todas são instâncias de `Error`.

**Exercício 05 — Lançar erros personalizados**

Cria uma função `findTaskById(id: number)` que procura uma tarefa num array.

Requisitos:

- Se encontrar, devolver a tarefa.
- Se não encontrar, lançar `NotFoundError`.
- Não devolver `null` quando a tarefa não existe.

---

### Nível 2 — Aplicação e raciocínio (6–10)

**Exercício 06 — Criar o middleware global**

Implementa `errorMiddleware.ts`.

Requisitos:

- Receber `(err, req, res, next)`.
- Reconhecer instâncias de `AppError`.
- Utilizar o status e a mensagem do erro personalizado.
- Para erros desconhecidos, devolver 500.
- Utilizar sempre o formato JSON definido na aula.

**Exercício 07 — Distinguir erros operacionais e inesperados**

Cria duas situações:

1. Uma tarefa não encontrada.
2. Uma falha de programação provocada por uma propriedade de `undefined`.

Demonstra que o middleware trata as duas situações de maneira diferente.

**Exercício 08 — Centralizar o tratamento de erros nas rotas**

Cria três endpoints:

- `GET /tasks/:id`
- `POST /tasks`
- `DELETE /tasks/:id`

Requisitos:

- Utilizar erros personalizados quando necessário.
- Encaminhar os erros para o middleware global.
- Evitar repetir respostas de erro em cada rota.

**Exercício 09 — Middleware de recurso não encontrado**

Implementa um middleware que responde quando nenhuma rota corresponde ao pedido.

Requisitos:

- Devolver status 404.
- Utilizar `NotFoundError`.
- Encaminhar o erro para o middleware global.

**Exercício 10 — Corrigir problemas no tratamento de erros**

Analisa este cenário:

Uma rota envia uma resposta de erro com `res.status(404).json(...)` e depois executa `next(error)`.

Identifica:

- Qual é o problema?
- O que pode acontecer ao ciclo de resposta?
- Como deves organizar o fluxo para evitar respostas duplicadas?

o erro é recurso não encontrado
no ciclo de resposta pode ter duas mensagem de erro porque o express retorna uma resposra ao cliente e depois em caminha para o middlware de erro isso poder gerar respostas duplicada.
para organizar e evitar as respostas duplicada precisomos de criar uma classs de erro que tratado do erro e em caminha para o middleware global de erro para ser tratado e gerear uma respostas para o cliente

---

### Nível 3 — Desafios avançados (11–13)

**Exercício 11 — Criar uma hierarquia extensível**

Adiciona duas classes:

- `BadRequestError` (400).
- `ForbiddenError` (403).

Requisitos:

- Herdar de `AppError`.
- Manter o mesmo padrão das classes anteriores.
- Demonstrar o seu funcionamento através de duas rotas.

**Exercício 12 — Logging de erros**

Melhora o middleware global.

Requisitos:

- Registar os erros inesperados no servidor.
- Incluir mensagem, stack trace, método HTTP e URL.
- Não expor informações internas ao cliente.
- Não registar desnecessariamente dados sensíveis do pedido.

**Exercício 13 — Tipagem segura dos erros**

Refactoriza o middleware para receber `err: unknown`.

Requisitos:

- Fazer verificações antes de aceder às propriedades do erro.
- Reconhecer `AppError`.
- Tratar erros desconhecidos com segurança.
- Manter o contrato de resposta JSON.

---

### Nível 4 — Desafios realistas (14–15)

**Exercício 14 — API de gestão de tarefas com tratamento global**

Constrói uma pequena API de tarefas com:

- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks`
- `DELETE /tasks/:id`

Requisitos:

- Utilizar `AppError`.
- Utilizar `NotFoundError`, `ConflictError` e `BadRequestError`.
- Implementar middleware global.
- Implementar middleware para rotas inexistentes.
- Evitar blocos de tratamento de erros repetitivos.
- Garantir que erros desconhecidos devolvem 500 sem detalhes internos.

**Exercício 15 — Auditoria do sistema de erros**

Faz uma revisão da API que construíste.

Simula pelo menos estas situações:

1. Consultar uma tarefa existente.
2. Consultar uma tarefa inexistente.
3. Criar uma tarefa com dados inválidos.
4. Criar uma tarefa duplicada.
5. Eliminar uma tarefa inexistente.
6. Provocar um erro inesperado.
7. Aceder a uma rota que não existe.

Para cada cenário, regista:

- Pedido efectuado.
- Status HTTP esperado.
- Resposta JSON recebida.
- Tipo de erro utilizado.
- Se alguma informação interna foi exposta indevidamente.

---

## Registo da aprendizagem

**O que consegui implementar:**

- **Onde tive dificuldades:**

- **Conceito que preciso de rever:**

- **O que aprendi sobre o tratamento global de erros:**

-

## Critérios de conclusão

- [x] Exercícios 01–05: fundamentos.
- [x] Exercícios 06–10: aplicação.
- [x] Exercícios 11–13: aprofundamento.
- [x] Exercícios 14–15: desafios realistas.
- [x] Código testado e comportamento dos erros compreendido.

**Regra de trabalho:** primeiro apresenta a tua tentativa. A solução será analisada, corrigida e explicada antes de passarmos ao exercício seguinte.
