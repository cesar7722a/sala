# Aula 21 — Configuração Fail-Fast no Arranque (`env` / `config`), Validação de Ambiente e Arquitectura Limpa para Produção

- **Data:** 2026-12-09
- **Semana:** Semana 04
- **Duração da Sessão:** 90 minutos (15 min revisão | 25 min teoria | 40 min código | 10 min registo)

---

## 1. Tema

Configuração centralizada de aplicações Node.js através de variáveis de ambiente (`.env`) e de um módulo `config`.

Implementação de uma estratégia Fail-Fast para validar as configurações obrigatórias durante o arranque da aplicação, impedindo que o servidor entre em funcionamento com configurações inválidas ou incompletas.

Organização da configuração de acordo com princípios de arquitectura limpa, separando o acesso às variáveis de ambiente da lógica de negócio e dos restantes componentes da aplicação.

## 2. Objectivos de Aprendizagem

- [ ] Compreender o que são variáveis de ambiente (`environment variables`).
- [ ] Compreender a finalidade dos ficheiros `.env` e `.env.example`.
- [ ] Identificar os problemas de aceder directamente a `process.env` em diferentes ficheiros.
- [ ] Compreender o conceito de configuração centralizada.
- [ ] Criar um módulo `config` responsável por disponibilizar as configurações da aplicação.
- [ ] Compreender a estratégia Fail-Fast.
- [ ] Implementar validação das variáveis de ambiente durante o arranque.
- [ ] Identificar configurações obrigatórias e opcionais.
- [ ] Validar tipos de dados, valores e formatos das configurações.
- [ ] Compreender como impedir que a aplicação arranque com configurações inválidas.
- [ ] Separar a configuração da aplicação da lógica de negócio.
- [ ] Preparar a aplicação para diferentes ambientes: desenvolvimento, testes e produção.
- [ ] Aplicar boas práticas de segurança na gestão de credenciais e segredos.

## 3. Pré-requisitos

### Conhecimentos prévios

- Conhecer JavaScript e TypeScript.
- Compreender módulos ES Modules (`import` e `export`).
- Conhecer Node.js e o seu processo de arranque.
- Compreender `process.env` e `process.exit()`.
- Ter noções de tratamento de erros com `try/catch`.
- Compreender funções, classes, interfaces e tipos TypeScript.
- Conhecer a arquitectura Controller-Service-Repository.
- Compreender separação de responsabilidades (SRP).
- Ter noções de Dependency Injection e Dependency Inversion Principle (DIP).
- Conhecer o funcionamento básico de servidores Express.

### Ferramentas e dependências

- Node.js LTS.
- TypeScript.
- Express.
- `tsx`.
- VS Code.
- Terminal Linux.
- `dotenv` (caso seja necessário utilizar carregamento de ficheiros `.env`).

Dependências a considerar:

```bash
npm install dotenv
npm install -D typescript tsx @types/node
```
