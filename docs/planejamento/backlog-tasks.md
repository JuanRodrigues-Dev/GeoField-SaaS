# Backlog de Tasks do MVP — GeoField SaaS

> Referência de horas do `docs/KANBAN.md`: `1 dia = 4 horas`.

## Fase 1 — Fundação, Governança e Infraestrutura

| ID | Task | Label | Estimativa |
| :--- | :--- | :--- | :---: |
| **T01** | Criar arquivos de governança (`AGENTS.md`, `SEGURANCA.md`, `ARQUITETURA.md`, `AGENT_LOG.md`, `docs/KANBAN.md`), `README.md`, `.gitignore`, `.env.example` e documentação de planejamento em `docs/planejamento/` | `infraestrutura` | 2h |
| **T02** | Registrar ADRs iniciais em `docs/decisoes/` (0001: Persistência poliglota, 0002: Arquitetura em camadas + `/api/v1` + Multi-tenant, 0003: Onboarding via `inviteCode` e RBAC) | `infraestrutura` | 2h |
| **T03** | Criar esqueleto de `apps/geofield-backend` (Java 21, Spring Boot, Maven, pacotes `com.geofield.*`, `application-{dev,prod}.properties`, `GET /api/v1/health` e `Dockerfile`) | `infraestrutura` | 3h |
| **T04** | Criar esqueleto de `apps/geofield-frontend` (React, TypeScript, Vite, Tailwind CSS, estrutura `features/`, `shared/`, `api/`, `types/`, `routes/`, tela base conectada ao `/health` e `Dockerfile`) | `infraestrutura` | 3h |
| **T05** | Configurar `gateway/nginx.conf`, `docker-compose-dev.yml` (MongoDB, Redis, backend, frontend, Nginx) e `docker-compose-prod.yml`, validando subida local | `infraestrutura` | 3h |

## Fase 2 — Segurança, Multi-Tenant e Autenticação

| ID | Task | Label | Estimativa |
| :--- | :--- | :--- | :---: |
| **T06** | Configurar Firebase Admin SDK, CORS e `GlobalExceptionHandler` (respostas padronizadas de erro e Bean Validation, sem stack trace) no back-end | `backend` | 3h |
| **T07** | Implementar filtro JWT do Firebase Auth, bloqueio de `email_verified = false` e resolução de contexto do tenant (`tenantId`, `role`, `userId`) com cache Redis + testes | `backend` | 4h |
| **T08** | Implementar `Organization` e `User` + `POST /api/v1/auth/register` (nova organização `GESTOR` ou ingresso via `inviteCode` como `TECNICO`) e `GET /api/v1/auth/me` + testes | `backend` | 4h |
| **T09** | Implementar gestão de equipe (`GET /api/v1/users` e `PATCH /api/v1/users/{id}` para alterar `role` `TECNICO` ↔ `COMERCIAL` ou `active`), restrito a `GESTOR`, com testes | `backend` | 3h |
| **T10** | Configurar Firebase Client SDK, `AuthContext`, cliente HTTP em `src/api/` (injeção automática do JWT) e rotas protegidas no front-end | `frontend` | 3h |
| **T11** | Construir telas de Login, Cadastro (nova empresa ou `inviteCode`), Recuperação de Senha e Aviso de Verificação de E-mail | `frontend` | 4h |

## Fase 3 — Motor Geoespacial e Mapeamento Interativo

| ID | Task | Label | Estimativa |
| :--- | :--- | :--- | :---: |
| **T12** | Modelar collection `assets` (GeoJSON polimórfico + índice composto `{ tenantId: 1, geometry: "2dsphere" }`) e implementar CRUD `/api/v1/assets` com RBAC e testes | `backend` | 4h |
| **T13** | Implementar `GET /api/v1/spatial/near` (`$geoNear` em `assets` e `work_orders` retornando `distanceMeters`) com testes | `backend` | 3h |
| **T14** | Implementar `POST /api/v1/spatial/within` (`$geoWithin`) e `POST /api/v1/spatial/impact` (`$geoIntersects`) com testes | `backend` | 3h |
| **T15** | Construir layout do Mapa Operacional com Leaflet, renderização de `Point`/`LineString`/`Polygon` a partir de `/api/v1/assets` e controle de camadas | `frontend` | 4h |
| **T16** | Integrar `leaflet-geoman` para criação, edição e exclusão de ativos no mapa (restrito a `GESTOR`) com formulário de atributos técnicos | `frontend` | 4h |
| **T17** | Integrar ferramentas espaciais na UI do mapa: consulta de viabilidade por raio (`$geoNear`), auditoria por zona (`$geoWithin`) e simulação de rompimento (`$geoIntersects`) | `integração` | 4h |

## Fase 4 — Ordens de Serviço, Concorrência, Storage e Cache

| ID | Task | Label | Estimativa |
| :--- | :--- | :--- | :---: |
| **T18** | Modelar `work_orders` (índice `{ tenantId: 1, location: "2dsphere" }`) e implementar CRUD `/api/v1/work-orders` e transição de status (foto `AFTER` opcional) | `backend` | 4h |
| **T19** | Implementar `POST /api/v1/work-orders/{id}/claim` com trava dupla (Redis `SET NX EX` + update atômico condicional no MongoDB retornando `409 Conflict`) + testes | `backend` | 4h |
| **T20** | Integrar Supabase Storage no back-end: upload multipart validado (`BEFORE`/`AFTER`, max 5 MB, bucket privado `/{tenantId}/os/{osId}/`) e endpoint de *Signed URLs* | `integração` | 4h |
| **T21** | Implementar cache *Cache-Aside* no Redis para `/assets` e `/dashboard/kpis`, invalidação por tenant (sem `KEYS *`), `/dashboard/heatmap` e headers `X-Cache-Status` / `X-Response-Time-Ms` | `backend` | 4h |
| **T22** | Construir gestão de Ordens de Serviço no front-end: listagem com filtros, abertura no mapa, detalhe e ação de assumir OS (`claim`) com tratamento de `409` | `frontend` | 4h |
| **T23** | Implementar upload de evidências (`BEFORE`/`AFTER`) e visualização segura por *Signed URLs* no detalhe da OS | `frontend` | 3h |
| **T24** | Construir Dashboard de KPIs, camada de *Heatmap* (`leaflet.heat`), gestão de equipe (`GESTOR` + cópia de `inviteCode`) e selo de telemetria de cache (`HIT`/`MISS` + `ms`) | `frontend` | 4h |

## Fase 5 — Qualidade, Seed e Deploy

| ID | Task | Label | Estimativa |
| :--- | :--- | :--- | :---: |
| **T25** | Criar seed realista para 2 tenants (ISP Fibra + Energia Solar) e validar isolamento multi-tenant, RBAC dos 3 perfis, concorrência no `claim` e invalidação de cache | `QA` | 4h |
| **T26** | Configurar deploy em produção (Render + Vercel + Atlas + Redis Cloud + Supabase + Firebase), revisar variáveis/CORS/HTTPS e finalizar `README.md` | `infraestrutura` | 4h |
