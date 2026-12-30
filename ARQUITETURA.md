# Arquitetura e organização de pastas — GeoField SaaS

> Guia de onde cada coisa fica. Ao criar um arquivo, siga este mapa. Se o lugar certo não estiver aqui, pergunte antes de inventar uma pasta nova.

## 1. Visão geral

```text
navegador ──> gateway (Nginx) ──┬──> frontend (React + Leaflet)
                                └──> /api ──> backend (Spring Boot /api/v1) ──┬──> MongoDB (GeoJSON 2dsphere)
                                                                              ├──> Redis (Cache-Aside + Locks)
                                                                              ├──> Firebase Auth (Validação JWT)
                                                                              └──> Supabase Storage (Bucket privado)
```

Monorepo: tudo em um único repositório.
- **Desenvolvimento local (`docker-compose-dev.yml`):** Nginx, frontend, backend, MongoDB e Redis sobem como containers isolados.
- **Produção Cloud:** Frontend hospedado na **Vercel**, backend empacotado via Docker no **Render**, conectado ao **MongoDB Atlas**, **Redis Cloud**, **Firebase Auth** e **Supabase Storage** (mantendo `docker-compose-prod.yml` disponível para execução containerizada completa).

## 2. Raiz do repositório

```text
/
├── AGENTS.md  SEGURANCA.md  ARQUITETURA.md  AGENT_LOG.md   instruções e diário
├── README.md                                                Sobre, Stack com versões, Guia de instalação
├── .gitignore  .env.example
├── docker-compose-dev.yml  docker-compose-prod.yml
├── apps/
│   ├── geofield-backend/
│   └── geofield-frontend/
├── gateway/                    nginx.conf
└── docs/
    ├── KANBAN.md
    ├── planejamento/           especificação do MVP, backlog de tasks, diagramas
    └── decisoes/               ADRs (0001-titulo.md)
```

## 3. Backend (Java 21, Spring Boot, Maven)

```text
apps/geofield-backend/
├── Dockerfile
├── pom.xml
└── src/
    ├── main/java/com/geofield/
    │   ├── controller/     endpoints REST (/api/v1/...), só recebem e devolvem DTOs
    │   ├── service/        regras de negócio, cache, locks e integrações
    │   ├── repository/     acesso ao MongoDB (Spring Data MongoDB + queries espaciais)
    │   ├── model/          documentos MongoDB e enums de domínio
    │   ├── dto/            objetos Request e Response (com Bean Validation)
    │   ├── exception/      exceções de domínio e GlobalExceptionHandler
    │   ├── security/       filtro JWT Firebase, contexto multi-tenant e RBAC
    │   └── config/         configurações (CORS, Firebase, Redis, Mongo, WebClient/Storage)
    ├── main/resources/
    │   ├── application.properties          comum a todos os ambientes
    │   ├── application-dev.properties
    │   └── application-prod.properties
    └── test/java/com/geofield/             espelha a estrutura do main
```

Fluxo obrigatório: `controller` → `service` → `repository`. Nunca pule uma camada e nunca exponha documentos de `model/` diretamente na API.

Padrão de organização escolhido: **por camada** (acima), com `dto/` separado de `model/`. Qualquer mudança futura nessa organização exige registro prévio em um ADR em `docs/decisoes/`.

### Nomes e convenções
- Classes: `AssetController`, `AssetService`, `AssetRepository`, `Asset`.
- DTOs: `AssetRequest`, `AssetResponse` (ou prefixados por contexto, como `RegisterRequest`, `AuthMeResponse`).
- Endpoints em minúsculas, no plural (para coleções de recursos) e versionados sob `/api/v1`: ex. `GET /api/v1/assets/{id}`, `GET /api/v1/work-orders`.
- Pacotes em minúsculas, sem acento nem underscore (`com.geofield.*`).

## 4. Frontend (React, TypeScript, Vite, Tailwind CSS, Leaflet)

```text
apps/geofield-frontend/
├── Dockerfile
├── package.json
└── src/
    ├── features/       uma pasta por funcionalidade de domínio
    │   ├── auth/       login, cadastro (empresa / inviteCode), verificação de e-mail
    │   ├── map/        mapa Leaflet, geoman, camadas, ferramentas espaciais e heatmap
    │   ├── work-orders/ listagem, criação, claim, status e upload/galeria de evidências
    │   ├── dashboard/  KPIs operacionais e monitor de telemetria de cache (HIT/MISS)
    │   └── team/       gestão de membros da organização e código de convite (GESTOR)
    ├── shared/         componentes de UI, layout, hooks e utilitários compartilhados
    ├── api/            cliente HTTP centralizado e módulos de chamada à API (/api/v1)
    ├── types/          tipos e contratos globais compartilhados entre features
    ├── routes/         definição de rotas públicas e protegidas por autenticação/role
    └── main.tsx
```

- Código usado por uma única feature fica dentro dela (`components/`, `hooks/`, páginas e tipos locais). Só vai para `shared/` quando mais de uma feature utilizar.
- Componentes nunca chamam `fetch` ou `axios` diretamente: toda comunicação HTTP passa por `src/api/`.
- Componentes e arquivos React em `PascalCase` (`AssetFormModal.tsx`); hooks começam com `use` (`useCacheTelemetry.ts`).

## 5. Gateway e Docker
- `gateway/nginx.conf`: encaminha `/` ao container `geofield-frontend` e `/api` ao container `geofield-backend`.
- Cada aplicação possui seu próprio `Dockerfile`.
- MongoDB e Redis rodam como serviços no `docker-compose-dev.yml` (nunca bancos embarcados).
- Variáveis sensíveis ficam exclusivamente em `.env.dev` e `.env.prod` (ignorados pelo Git) ou nas variáveis de ambiente da plataforma cloud (Render / Vercel).

## 6. Testes
- Backend: `src/test/java/com/geofield/...`, mesmo pacote da classe testada, sufixo `Test` (`WorkOrderServiceTest`).
- Frontend: ao lado do arquivo testado (`Component.test.tsx`) ou em `__tests__/`.

## 7. Documentação
- Decisão técnica relevante (arquitetura, persistência, segurança, bibliotecas): novo ADR em `docs/decisoes/`, no formato **Contexto**, **Decisão**, **Alternativas descartadas** e **Consequências**.
- ADRs não são apagados nem reescritos: se uma decisão mudar, cria-se um novo ADR marcando o anterior como substituído.
- Estado atual, histórico de entregas e bloqueios: `AGENT_LOG.md`.
