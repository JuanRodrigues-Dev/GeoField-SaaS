# Especificação de Produto e Arquitetura (MVP — GeoField SaaS)

---

## 1. Visão Geral do Produto

### 1.1 Proposta de Valor
O **GeoField SaaS** é uma plataforma web multi-tenant (B2B) de inteligência geográfica e gestão de operações em campo (*Field Service*), projetada inicialmente para **Provedores de Internet Regionais (ISPs)** e **Empresas de Energia Solar / Manutenção Elétrica**.

O sistema elimina o uso de planilhas desconexas e mapas estáticos, unificando em uma única interface interativa o **cadastro topológico da infraestrutura** (pontos de atendimento, rotas de cabos/redes e áreas de cobertura) com a **gestão auditável de Ordens de Serviço (OS)** em tempo real.

### 1.2 Diferencial Competitivo e Acadêmico
- **Além de Pinos no Mapa:** Modela a infraestrutura real utilizando três primitivas GeoJSON (`Point`, `LineString` e `Polygon`) e cruza essas geometrias para análise de viabilidade comercial e impacto de falhas.
- **Multi-Tenant desde a Fundação:** Isolamento lógico rigoroso por empresa (`tenantId`) em banco de dados, cache e object storage.
- **Transparência de Performance:** Exibe em tempo real a origem dos dados (*Cache HIT* via Redis vs. *Cache MISS / GeoQuery* via MongoDB) e o tempo de resposta em milissegundos.

---

## 2. Personas e Matriz de Permissões (RBAC)

Os três perfis abaixo compõem o controle de acesso do MVP:

| Perfil (`role`) | Descrição | Principais Responsabilidades |
| :--- | :--- | :--- |
| **`GESTOR`** | Administrador / Gestor Operacional (Escritório) | Gerencia organização e equipe, cadastra/edita ativos no mapa, executa simulações de impacto, abre/gerencia OS e acompanha KPIs. |
| **`TECNICO`** | Técnico de Campo (Mobile Web) | Visualiza ativos e OS no mapa, assume atendimento (com trava de concorrência), anexa evidências fotográficas (`BEFORE`/`AFTER`) e conclui OS. |
| **`COMERCIAL`** | Consultor Comercial / Vendedor (Escritório ou Rua) | Visualiza cobertura e ativos (somente leitura) e executa consultas de viabilidade (`$geoNear`) para checar distância até o ponto mais próximo. |

### Matriz de Permissões

| Funcionalidade / Recurso | `GESTOR` | `TECNICO` | `COMERCIAL` |
| :--- | :---: | :---: | :---: |
| Gerenciar membros da organização (`role` `TECNICO` ↔ `COMERCIAL` e `active`) e ver `inviteCode` | Sim | Não | Não |
| Criar, editar e excluir ativos (`Point`, `LineString`, `Polygon`) | Sim | Não | Não |
| Visualizar mapa, camadas e ativos da empresa | Sim | Sim | Sim |
| Consulta de viabilidade (`$geoNear`) | Sim | Sim | Sim |
| Filtro por área (`$geoWithin`) e simulação de impacto (`$geoIntersects`) | Sim | Sim | Somente leitura |
| Abrir e cancelar Ordens de Serviço | Sim | Não | Não |
| Assumir OS (`ABERTA` → `EM_ANDAMENTO`), enviar fotos e concluir OS | Sim | Sim | Não |
| Visualizar Dashboard de KPIs e Monitor de Cache | Sim | Limitado (suas OS) | Não |

---

## 3. Requisitos Funcionais do MVP

### Módulo A: Autenticação, Multi-Tenant e Gestão de Acesso (Firebase Auth)
- **RF01 — Cadastro de Organização e Onboarding via `inviteCode`:**
  - **Criar nova empresa:** O usuário cria conta no Firebase Auth, registra uma nova `Organization` no MongoDB (que recebe um `inviteCode` único gerado no backend, ex.: `FIBRA-8492`) e nasce vinculado como `GESTOR`.
  - **Ingressar em empresa existente:** Novos membros criam sua própria conta no Firebase Auth informando o `inviteCode` da organização e entram automaticamente com perfil padrão `TECNICO` (nunca `GESTOR` via payload). O `GESTOR` pode alterar o perfil do membro entre `TECNICO` e `COMERCIAL` ou desativá-lo via `PATCH /api/v1/users/{id}`.
- **RF02 — Verificação Obrigatória de E-mail:** Envio automático de link de confirmação pelo Firebase Auth; o backend bloqueia rotas protegidas enquanto `email_verified` no JWT for `false`.
- **RF03 — Login, Logout e Recuperação de Senha:** Fluxo completo via JWT do Firebase Auth e redefinição de senha por e-mail.
- **RF04 — RBAC e Isolamento por Tenant:** Validação server-side do JWT, resolução de `tenantId`, `role` e `active` a partir do `firebaseUid` (com cache no Redis) e injeção obrigatória do `tenantId` em todas as consultas. Nenhum endpoint aceita `tenantId` enviado pelo cliente.

### Módulo B: Mapeamento de Infraestrutura e Operações Espaciais (Leaflet + MongoDB GeoJSON)
- **RF05 — Desenho Interativo de Ativos no Mapa (`leaflet-geoman`):**
  - `Point`: CTOs, postes, usinas solares ou clientes críticos.
  - `LineString`: Traçados de fibra óptica, redes de distribuição ou circuitos.
  - `Polygon`: Zonas de cobertura comercial, bairros ou setores operacionais.
- **RF06 — Análise de Proximidade e Viabilidade (`$geoNear`):** Clique no mapa + definição de raio (ex.: `100m` a `2000m`), listando ativos e OS do tenant ordenados por distância e exibindo `distanceMeters`. *(Rastreamento GPS em tempo real de técnicos fica fora do escopo do MVP).*
- **RF07 — Filtro por Área de Cobertura (`$geoWithin`):** Seleção de um polígono cadastrado (ou desenhado) listando ativos e OS contidos exclusivamente no perímetro.
- **RF08 — Simulação de Impacto e Rompimento (`$geoIntersects`):** Desenho de polígono de incidente identificando todas as rotas (`LineString`), pontos (`Point`) e zonas (`Polygon`) afetadas.

### Módulo C: Gestão de Ordens de Serviço e Evidências (CRUD + Supabase Storage)
- **RF09 — CRUD de Ordens de Serviço:** Criação, listagem com filtros, detalhamento e atualização de status (`ABERTA`, `EM_ANDAMENTO`, `CONCLUIDA`, `CANCELADA`) vinculadas a uma coordenada `Point` e opcionalmente a um `assetId`. A anexação de foto `AFTER` é **opcional** para transição ao status `CONCLUIDA`.
- **RF10 — Trava de Concorrência em Dupla Camada (`claim`):**
  - **Camada 1 (Redis):** Lock distribuído temporário (`SET lock:os:{osId} {userId} NX EX 30`), rejeitando concorrência imediata com HTTP `409 Conflict`.
  - **Camada 2 (MongoDB):** Atualização atômica condicional exigindo `status == ABERTA` e `tenantId == currentTenantId`.
- **RF11 — Upload Seguro de Evidências (Supabase Storage):**
  - Fotos tipadas (`BEFORE` / `AFTER`) intermediadas pelo backend Spring Boot com validação de formato (`image/jpeg`, `image/png`, `image/webp`) e limite de `5 MB`.
  - Armazenamento em bucket privado (`/{tenantId}/os/{osId}/{uuid}.{ext}`) e leitura via *Signed URLs* temporárias geradas pelo backend.

### Módulo D: Performance e Visualização Gerencial (Redis + UI)
- **RF12 — Camadas Inteligentes e Mapa de Calor:** Controle de camadas (Pontos, Linhas, Polígonos, OS Ativas) e *Heatmap* (`leaflet.heat`).
- **RF13 — Painel de Indicadores (KPIs):** OS abertas, OS críticas, taxa de conclusão, tempo médio de atendimento e ativos em manutenção/alerta.
- **RF14 — Monitor de Cache em Tempo Real:** Endpoints cacheados retornam os headers `X-Cache-Status` (`HIT` ou `MISS`) e `X-Response-Time-Ms`, exibidos em um selo na UI.

---

## 4. Modelagem Inicial de Dados (MongoDB)

### 4.1 `organizations`
- Campos: `_id`, `name`, `segment` (`ISP` | `SOLAR`), `inviteCode` (único), `createdAt`.
- Índices: `{ inviteCode: 1 }` (único).

### 4.2 `users`
- Campos: `_id`, `firebaseUid`, `tenantId`, `name`, `email`, `role` (`GESTOR` | `TECNICO` | `COMERCIAL`), `active`, `createdAt`.
- Índices: `{ firebaseUid: 1 }` (único), `{ tenantId: 1, email: 1 }`.

### 4.3 `assets`
- Campos: `_id`, `tenantId`, `name`, `assetType` (`CTO` | `POSTE` | `USINA_SOLAR` | `FIBRA` | `CIRCUITO` | `ZONA_COBERTURA`), `status` (`OPERATIONAL` | `MAINTENANCE` | `ALERT` | `INACTIVE`), `geometry` (GeoJSON `Point` | `LineString` | `Polygon`), `attributes` (mapa flexível), `createdBy`, `updatedAt`.
- Índices: `{ tenantId: 1, geometry: "2dsphere" }`, `{ tenantId: 1, assetType: 1, status: 1 }`.

### 4.4 `work_orders`
- Campos: `_id`, `tenantId`, `title`, `description`, `priority` (`LOW` | `MEDIUM` | `HIGH` | `CRITICAL`), `status` (`ABERTA` | `EM_ANDAMENTO` | `CONCLUIDA` | `CANCELADA`), `location` (GeoJSON `Point`), `assetId` (opcional), `openedBy`, `assignedTo`, `evidences` (`id`, `type`, `storagePath`, `uploadedBy`, `uploadedAt`), `createdAt`, `startedAt`, `completedAt`.
- Índices: `{ tenantId: 1, location: "2dsphere" }`, `{ tenantId: 1, status: 1, priority: 1 }`, `{ tenantId: 1, assignedTo: 1 }`.

---

## 5. Contratos Principais da API REST (`/api/v1`)

| Módulo | Método e Endpoint | Perfis | Observação |
| :--- | :--- | :--- | :--- |
| **Saúde** | `GET /api/v1/health` | Público | Healthcheck e *warm-up* do container no Render |
| **Auth** | `POST /api/v1/auth/register` | Autenticado (novo UID) | Cria organização (`GESTOR`) ou ingressa via `inviteCode` (`TECNICO`) |
| **Auth** | `GET /api/v1/auth/me` | Todos | Perfil, `role` e dados da organização (inclui `inviteCode` para `GESTOR`) |
| **Equipe** | `GET /api/v1/users` | `GESTOR` | Lista membros da organização |
| **Equipe** | `PATCH /api/v1/users/{id}` | `GESTOR` | Altera `role` (`TECNICO` ↔ `COMERCIAL`) ou status `active` |
| **Ativos** | `GET /api/v1/assets` | Todos | Cache Redis (`geofield:{tenantId}:assets:all`) + headers de telemetria |
| **Ativos** | `POST /api/v1/assets` | `GESTOR` | Cria ativo GeoJSON e invalida cache do tenant |
| **Ativos** | `PUT /api/v1/assets/{id}` | `GESTOR` | Atualiza ativo e invalida cache do tenant |
| **Ativos** | `DELETE /api/v1/assets/{id}` | `GESTOR` | Remove ativo e invalida cache do tenant |
| **Espacial** | `GET /api/v1/spatial/near` | Todos | `$geoNear` (`lng`, `lat`, `radiusMeters`) com `distanceMeters` |
| **Espacial** | `POST /api/v1/spatial/within` | Todos | `$geoWithin` por GeoJSON `Polygon` ou `assetId` de zona |
| **Espacial** | `POST /api/v1/spatial/impact` | Todos | `$geoIntersects` por GeoJSON `Polygon` de incidente |
| **OS** | `GET /api/v1/work-orders` | Todos | Lista OS do tenant com filtros |
| **OS** | `POST /api/v1/work-orders` | `GESTOR` | Abre nova OS e invalida KPIs do tenant |
| **OS** | `POST /api/v1/work-orders/{id}/claim` | `GESTOR`, `TECNICO` | Trava Redis + update atômico MongoDB (`409 Conflict` se já assumida) |
| **OS** | `PATCH /api/v1/work-orders/{id}/status` | `GESTOR`, `TECNICO` | Atualiza status (conclusão sem exigir foto `AFTER` obrigatória) |
| **OS** | `POST /api/v1/work-orders/{id}/evidences` | `GESTOR`, `TECNICO` | Upload multipart (`BEFORE`/`AFTER`) ao Supabase Storage |
| **OS** | `GET /api/v1/work-orders/{id}/evidences/{evidenceId}/url` | `GESTOR`, `TECNICO` | Gera *Signed URL* temporária |
| **Dashboard** | `GET /api/v1/dashboard/kpis` | `GESTOR`, `TECNICO` | Cache Redis (`geofield:{tenantId}:kpis`) + headers de telemetria |
| **Dashboard** | `GET /api/v1/dashboard/heatmap` | `GESTOR`, `TECNICO` | Pontos agregados de falhas/OS para o `leaflet.heat` |
