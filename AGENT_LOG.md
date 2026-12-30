# Agent Log — GeoField SaaS

Entradas mais recentes no topo. Não apagar entradas antigas.

## Estado atual
- Sprint: Fase 1 — Fundação, Governança e Infraestrutura
- Última task concluída: T04 (#6) — Esqueleto de `apps/geofield-frontend` (React 19, TypeScript 7, Vite 8, Tailwind CSS 4 e `Dockerfile`)
- Próxima task: T05 (#7) — Configurar gateway Nginx e Docker Compose (`dev` e `prod`) com MongoDB e Redis
- Pendências / bloqueios: Nenhum bloqueio técnico.

## Decisões
| Data | Decisão | Motivo |
|------|---------|--------|
| 2026-12-30 | Adotar Spring Boot `4.1.4` (Spring Framework 7 / Jakarta EE 11) com Java 21 LTS e Maven Wrapper oficial | Linha estável e atualizada com starters modulares (`webmvc`, `validation`, `data-mongodb`, `data-redis`), compatível com `firebase-admin` 9.12.0 e independente de instalação global do Maven. |
| 2026-12-30 | Manter os 3 perfis no RBAC (`GESTOR`, `TECNICO`, `COMERCIAL`) | Preserva o caso de uso comercial de consulta de viabilidade (`$geoNear`) sem permissão de escrita na rede. |
| 2026-12-30 | Onboarding de membros via `inviteCode` no cadastro público (entrando como `TECNICO`) + alteração de perfil via `PATCH /api/v1/users/{id}` pelo `GESTOR` | Evita complexidade de senha temporária e servidor SMTP próprio no Firebase Admin SDK, mantendo segurança contra auto-promoção a `GESTOR`. |
| 2026-12-30 | Foto `AFTER` opcional para concluir Ordem de Serviço | Simplifica a operação em campo no MVP mantendo suporte completo a upload de evidências `BEFORE` e `AFTER`. |
| 2026-12-30 | Backend organizado por camadas em `com.geofield` (com `dto/` separado de `model/`) e API sob `/api/v1` | Alinha as diretrizes do `ARQUITETURA.md` com o contrato REST da especificação do MVP e o proxy `/api` do Nginx. |
| 2026-12-30 | Ambiente `dev` via Docker Compose (MongoDB + Redis locais + Nginx) e `prod` compatível com Cloud (Vercel + Render + Atlas + Redis Cloud) | Garante reprodutibilidade local sem banco embarcado e deploy gerenciado de baixo custo em produção. |

## Registro
### [2026-12-30] T04 (#6) — Criar esqueleto de `apps/geofield-frontend` (React 19, TypeScript 7, Vite 8, Tailwind CSS 4 e `Dockerfile`)
- Feito: Inicializado o módulo `apps/geofield-frontend` com React 19, TypeScript 7, Vite 8, Tailwind CSS 4, React Router 7, Oxlint e Vitest; estruturadas as pastas `src/{features,shared,api,types,routes}` e criado `apps/geofield-frontend/AGENTS.md`; implementado cliente HTTP centralizado (`httpClient.ts` com extração de headers de telemetria `X-Cache-Status` e `X-Response-Time-Ms`) e `healthApi.ts` consumindo `GET /api/v1/health`; construídos `AppShell`, hook `useSystemHealth`, página `SystemStatusPage` e rotas `AppRoutes`; adicionados 4 testes automatizados (`healthApi.test.ts` e `SystemStatusPage.test.tsx`); criado `Dockerfile` multi-stage (`dev` com Vite HMR e `prod` com Nginx estático + `nginx.spa.conf`).
- Arquivos alterados: `apps/geofield-frontend/package.json`, `apps/geofield-frontend/package-lock.json`, `apps/geofield-frontend/tsconfig*.json`, `apps/geofield-frontend/.oxlintrc.json`, `apps/geofield-frontend/vite.config.ts`, `apps/geofield-frontend/vitest.config.ts`, `apps/geofield-frontend/index.html`, `apps/geofield-frontend/AGENTS.md`, `apps/geofield-frontend/Dockerfile`, `apps/geofield-frontend/nginx.spa.conf`, `apps/geofield-frontend/.dockerignore`, `apps/geofield-frontend/src/**`, `AGENTS.md`, `README.md`, `AGENT_LOG.md`.
- Como testar: Em `apps/geofield-frontend`, executar `npm run lint` (`0 warnings, 0 errors`), `npm run test` (`4 passed`) e `npm run build` (`dist/` gerado sem erros).
- Commit: 7 commits semânticos granulares em `feature/task-6-esqueleto-frontend` (`chore`, `docs(frontend)`, `feat` de `api`, `feat` de `layout/rotas`, `test`, `build` e `docs`).
- Problemas e soluções: Removida chamada síncrona de `setState` dentro do `useEffect` em `useSystemHealth.ts` movendo o reset de estado para o handler `refresh`, eliminando o alerta `react(set-state-in-effect)` do Oxlint.
- Próximo passo: Após revisão/merge do PR da T04 (#6) na `development`, iniciar a **T05 (#7)** (configuração de `gateway/nginx.conf`, `docker-compose-dev.yml` e `docker-compose-prod.yml` com MongoDB 8.0 e Redis 7.4).

### [2026-12-30] T03 (#5) — Criar esqueleto de `apps/geofield-backend` (Java 21, Spring Boot 4.1.4, `/api/v1/health` e `Dockerfile`)
- Feito: Estruturado o módulo `apps/geofield-backend` com Java 21 LTS, Spring Boot `4.1.4` e Maven Wrapper (`mvnw` / `mvnw.cmd`); criados os pacotes em camadas `com.geofield.{controller,service,repository,model,dto,exception,security,config}` e `apps/geofield-backend/AGENTS.md`; configurados `application.properties`, `application-dev.properties`, `application-prod.properties` e `application-test.properties` (usando o namespace `spring.mongodb.*` do Spring Boot 4); implementado o endpoint público `GET /api/v1/health` (`HealthController` → `HealthService` → `HealthResponse` com `Clock` injetável); criado `Dockerfile` multi-stage com usuário não-root; executada suíte `.\mvnw.cmd test` com 3 classes de teste aprovadas (`BUILD SUCCESS`).
- Arquivos alterados: `apps/geofield-backend/pom.xml`, `apps/geofield-backend/mvnw`, `apps/geofield-backend/mvnw.cmd`, `apps/geofield-backend/.mvn/wrapper/maven-wrapper.properties`, `apps/geofield-backend/.gitattributes`, `apps/geofield-backend/.dockerignore`, `apps/geofield-backend/Dockerfile`, `apps/geofield-backend/AGENTS.md`, `apps/geofield-backend/src/main/java/com/geofield/**`, `apps/geofield-backend/src/main/resources/application*.properties`, `apps/geofield-backend/src/test/**`, `AGENTS.md`, `README.md`, `AGENT_LOG.md`.
- Como testar: Executar `cd apps/geofield-backend` e `.\mvnw.cmd test` (com `JAVA_HOME` apontando para o JDK 21); validar `Tests run: 3, Failures: 0, Errors: 0`.
- Commit: `chore(backend): configura esqueleto Spring Boot 4.1, perfis e Dockerfile (#5)`, `feat(backend): implementa endpoint público GET /api/v1/health com testes (#5)` e `docs: atualiza versão do Spring Boot 4.1 e registra entrega da T03 (#5)`.
- Problemas e soluções: O shim `javapath` do Windows apontava `JAVA_HOME` para `Common Files\Oracle\Java`; resolvido consultando `java.home` diretamente da JVM (`C:\Program Files\Java\jdk-21.0.12.1`).
- Próximo passo: Após revisão/merge do PR da T03 (#5) na `development`, iniciar a **T04 (#6)** (esqueleto do `apps/geofield-frontend` com React, TypeScript, Vite, Tailwind CSS e `Dockerfile`).

### [2026-12-30] T02 — Registrar ADRs iniciais em `docs/decisoes/`
- Feito: Documentados os três Architecture Decision Records iniciais do projeto seguindo o formato oficial (Contexto, Decisão, Alternativas descartadas e Consequências): ADR 0001 (Persistência poliglota com MongoDB GeoJSON, Redis, Firebase Auth e Supabase Storage), ADR 0002 (Monorepo, backend em camadas, prefixo `/api/v1` e isolamento multi-tenant server-side) e ADR 0003 (Onboarding via `inviteCode`, matriz RBAC com 3 perfis e foto `AFTER` opcional na OS).
- Arquivos alterados: `docs/decisoes/0001-persistencia-poliglota-cache-e-storage.md`, `docs/decisoes/0002-arquitetura-monorepo-camadas-api-v1-e-isolamento-multitenant.md`, `docs/decisoes/0003-onboarding-invite-code-rbac-e-evidencias-os.md`, `AGENT_LOG.md`.
- Como testar: Verificar a presença e formatação dos 3 arquivos em `docs/decisoes/` e revisar `git diff development...docs/task-2-adrs-iniciais`.
- Commit: `docs: adiciona ADRs iniciais de persistência, arquitetura e onboarding (#2)` e `docs: registra entrega da T02 no AGENT_LOG (#2)`.
- Problemas e soluções: Sincronizadas as branches `main` e `development` antes da criação de `docs/task-2-adrs-iniciais` a partir da `development` após o merge do PR #1.
- Próximo passo: Após o merge do PR da T02 na `development`, iniciar a **T03** (esqueleto do `apps/geofield-backend` com Java 21, Spring Boot, `GET /api/v1/health` e `Dockerfile`).

### [2026-12-30] T01 — Governança, documentação base e planejamento do monorepo
- Feito: Criados e personalizados os arquivos de governança (`AGENTS.md`, `SEGURANCA.md`, `ARQUITETURA.md`, `AGENT_LOG.md`, `docs/KANBAN.md`), configuração raiz (`README.md`, `.gitignore`, `.env.example` apenas com valores fictícios) e documentação de produto/planejamento (`docs/planejamento/especificacao-mvp.md` e `docs/planejamento/backlog-tasks.md`).
- Arquivos alterados: `AGENTS.md`, `SEGURANCA.md`, `ARQUITETURA.md`, `AGENT_LOG.md`, `README.md`, `.gitignore`, `.env.example`, `docs/KANBAN.md`, `docs/planejamento/especificacao-mvp.md`, `docs/planejamento/backlog-tasks.md`.
- Como testar: Conferir `git status` para validar que apenas os 10 arquivos esperados da T01 constam para rastreamento e que nenhum arquivo `.env` real ou segredo está presente.
- Commit: `chore: initialize repository with gitignore and env template`, `docs: add monorepo governance, security and architecture guides (#1)` e `docs: add kanban workflow, MVP specification and task backlog (#1)`.
- Problemas e soluções: Repositório recém-inicializado ainda sem commits; inicializadas as branches `main` e `development` e criada a branch de trabalho `docs/task-1-governanca-planejamento` conforme fluxo do `AGENTS.md`.
- Próximo passo: Executar a **T02** (criação dos 3 ADRs iniciais em `docs/decisoes/`).
