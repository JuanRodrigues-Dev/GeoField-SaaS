# Agent Log — GeoField SaaS

Entradas mais recentes no topo. Não apagar entradas antigas.

## Estado atual
- Sprint: Fase 1 — Fundação, Governança e Infraestrutura
- Última task concluída: T02 — Registrar ADRs iniciais em `docs/decisoes/`
- Próxima task: T03 — Criar esqueleto de `apps/geofield-backend` (Java 21, Spring Boot, `/api/v1/health` e `Dockerfile`)
- Pendências / bloqueios: Nenhum bloqueio técnico.

## Decisões
| Data | Decisão | Motivo |
|------|---------|--------|
| 2026-12-30 | Manter os 3 perfis no RBAC (`GESTOR`, `TECNICO`, `COMERCIAL`) | Preserva o caso de uso comercial de consulta de viabilidade (`$geoNear`) sem permissão de escrita na rede. |
| 2026-12-30 | Onboarding de membros via `inviteCode` no cadastro público (entrando como `TECNICO`) + alteração de perfil via `PATCH /api/v1/users/{id}` pelo `GESTOR` | Evita complexidade de senha temporária e servidor SMTP próprio no Firebase Admin SDK, mantendo segurança contra auto-promoção a `GESTOR`. |
| 2026-12-30 | Foto `AFTER` opcional para concluir Ordem de Serviço | Simplifica a operação em campo no MVP mantendo suporte completo a upload de evidências `BEFORE` e `AFTER`. |
| 2026-12-30 | Backend organizado por camadas em `com.geofield` (com `dto/` separado de `model/`) e API sob `/api/v1` | Alinha as diretrizes do `ARQUITETURA.md` com o contrato REST da especificação do MVP e o proxy `/api` do Nginx. |
| 2026-12-30 | Ambiente `dev` via Docker Compose (MongoDB + Redis locais + Nginx) e `prod` compatível com Cloud (Vercel + Render + Atlas + Redis Cloud) | Garante reprodutibilidade local sem banco embarcado e deploy gerenciado de baixo custo em produção. |

## Registro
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
