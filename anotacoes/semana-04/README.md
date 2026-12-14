# Semana 04: Arquitectura Backend, Padrões e SOLID

## 1. Objectivos da Semana
- Compreender a separação de responsabilidades no Backend: Controllers, Services e Repositories.
- Aplicar princípios de Clean Architecture e SOLID (em especial SRP e DIP) no ecossistema Node.js.
- Isolar regras de negócio da camada de transporte HTTP (Express) e da camada de persistência.
- Implementar classes de erro personalizadas (`AppError`) e um middleware centralizado para intercepção global de excepções.
- Estruturar a configuração da aplicação de forma centralizada e segura.

## 2. Conteúdos Previstos e Aulas
- [x] **Aula 18:** [`aula-18-introducao-arquitectura-controller-service-repository.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/anotacoes/semana-04/aula-18-introducao-arquitectura-controller-service-repository.md) — Introdução ao padrão Controller-Service-Repository, SRP e implementação da hierarquia de erros (`AppError`, `NotFoundError`, `UnauthorizedError`, `ConflictError` e `errorMiddleware`).
- [x] **Aula 19:** [`aula-19-controller-service-repository-e-dtos.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/anotacoes/semana-04/aula-19-controller-service-repository-e-dtos.md) — Refactorização Prática em 3 Camadas: DTOs, Contratos (`Interfaces`), Services puros com `AppError` e Repositories em memória.
- [x] **Aula 20:** [`aula-20-inversao-de-dependencias-e-factory.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/anotacoes/semana-04/aula-20-inversao-de-dependencias-e-factory.md) — Inversão de Dependências (DIP), `FileStorageCoursesRepository` em JSON e Padrão Factory.
- [x] **Aula 21:** [`aula-21-configuracao-fail-fast.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/anotacoes/semana-04/aula-21-configuracao-fail-fast.md) — Configuração e validação Fail-Fast de variáveis de ambiente no arranque.

## 3. Exercícios Práticos da Semana
Consulta o caderno de exercícios em: [`../../exercicios/semana-04.md`](file:///home/cesar-antonio/Documentos/projectos/nodejs-backend-roadmap/exercicios/semana-04.md)

## 4. Aplicação no Projecto da Empresa
- Comparar a organização de pastas da empresa com a arquitectura em 3 camadas estudada.
- Verificar onde se encontram as regras de negócio: estão nos Controllers ou devidamente isoladas em Services?
- Analisar a consistência do tratamento global de erros do projecto.

## 5. Dúvidas e Conclusões
- Dúvida 1:
- Dúvida 2:
