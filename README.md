# GeoField SaaS — Plataforma de Inteligência Geoespacial e Gestão de Campo

Plataforma web multi-tenant (B2B) de inteligência geográfica e gestão de operações em campo (*Field Service*), projetada para **Provedores de Internet Regionais (ISPs)** e **Empresas de Energia Solar / Manutenção Elétrica**.

O **GeoField SaaS** unifica em uma única interface interativa o **cadastro topológico da infraestrutura** em padrão GeoJSON (`Point`, `LineString` e `Polygon`) com a **gestão auditável de Ordens de Serviço (OS)**, consultas espaciais nativas (`$geoNear`, `$geoWithin`, `$geoIntersects`), controle de concorrência distribuído e telemetria em tempo real de cache.

---

## Sobre o Projeto

- **Isolamento Multi-Tenant:** Todas as operações de banco de dados, cache e armazenamento de arquivos são isoladas logicamente por empresa (`tenantId`), resolvido exclusivamente no servidor a partir do token JWT autenticado.
- **Três Perfis Operacionais (RBAC):**
  - `GESTOR`: Gerencia equipe, cadastra/edita ativos no mapa, simula impactos, abre/gerencia OS e acompanha KPIs.
  - `TECNICO`: Visualiza ativos e OS em campo, assume atendimentos (com trava de concorrência), anexa evidências fotográficas (`BEFORE`/`AFTER`) e conclui chamados.
  - `COMERCIAL`: Visualiza cobertura e executa análises de viabilidade técnica/comercial por proximidade (`$geoNear` com distância exata em metros).
- **Persistência Poliglota & Telemetria:** Combina **MongoDB** (índices `2dsphere`), **Redis** (*Cache-Aside* por tenant + locks distribuídos `SET NX EX`), **Firebase Auth** (identidade + verificação obrigatória de e-mail) e **Supabase Storage** (bucket privado + *Signed URLs*), exibindo na interface a origem e latência das respostas (`X-Cache-Status: HIT|MISS` e `X-Response-Time-Ms`).

---

## Stack Tecnológica

| Camada | Tecnologia | Versão Alvo | Papel |
| :--- | :--- | :--- | :--- |
| **Backend** | Java (LTS) | `21` | Linguagem base da API REST |
| **Backend Framework** | Spring Boot + Maven | `3.4.x` / `3.9+` | API REST, Segurança, Validação, Spring Data MongoDB e Redis |
| **Frontend** | React + TypeScript + Vite | `19.x` / `5.8+` / `6.x` | SPA tipada de alta performance |
| **Estilização** | Tailwind CSS | `4.x` | Sistema utilitário de estilos responsivos |
| **Motor GIS (UI)** | Leaflet + Geoman + Heat | `1.9.x` / `2.17+` / `0.2.x` | Mapa interativo, desenho vetorial e mapa de calor |
| **Banco Primário** | MongoDB (Container / Atlas) | `8.0` | Persistência documental e consultas GeoJSON (`2dsphere`) |
| **Cache & Locks** | Redis (Container / Redis Cloud) | `7.4` | *Cache-Aside* multi-tenant e travas de concorrência de OS |
| **Autenticação** | Firebase Authentication | Admin SDK `9.4+` / Web `11.x` | Emissão/validação de JWT e verificação de e-mail |
| **Object Storage** | Supabase Storage | API REST v1 | Armazenamento privado de evidências com *Signed URLs* |
| **Gateway & Containers** | Nginx + Docker Compose | `1.27` / Compose `v2` | Roteamento reverso (`/` e `/api`) e orquestração de containers |

---

## Estrutura do Monorepo

```text
/
├── AGENTS.md                 # Diretrizes gerais de desenvolvimento, Git e ambientes
├── SEGURANCA.md              # Regras obrigatórias de segurança e proteção de dados
├── ARQUITETURA.md            # Organização de pastas, camadas e convenções de código
├── AGENT_LOG.md              # Diário contínuo de estado, decisões e entregas por task
├── .env.example              # Modelo de variáveis de ambiente (apenas valores fictícios)
├── docker-compose-dev.yml    # Ambiente local completo (criado na T05)
├── docker-compose-prod.yml   # Orquestração de produção containerizada (criado na T05)
├── gateway/                  # Configuração do proxy reverso Nginx (criado na T05)
├── apps/
│   ├── geofield-backend/     # API Spring Boot em com.geofield (criado na T03)
│   └── geofield-frontend/    # SPA React + TypeScript + Leaflet (criado na T04)
└── docs/
    ├── KANBAN.md             # Regras do fluxo Kanban e labels do GitHub Projects
    ├── planejamento/         # Especificação refinada do MVP e backlog de tasks
    └── decisoes/             # Architecture Decision Records (ADRs)
```

---

## Guia de Instalação e Configuração Inicial

### Pré-requisitos
- **Docker** e **Docker Compose v2** (para subir todo o ambiente integrado via containers)
- **JDK 21** e **Maven 3.9+** (opcional, para execução/testes locais fora do container)
- **Node.js 22 LTS** e **npm 10+** (opcional, para execução/lint local do frontend)
- Contas gratuitas nos serviços gerenciados para integração de autenticação e storage:
  - Projeto no **Firebase Console** com provedor *Email/Password* habilitado.
  - Projeto no **Supabase** com bucket privado `geofield-evidences`.

### Passo a passo

1. **Clonar o repositório:**
   ```bash
   git clone https://github.com/JuanRodrigues-Dev/GeoField-SaaS.git
   cd GeoField-SaaS
   ```

2. **Configurar as variáveis de ambiente locais:**
   Copie o arquivo `.env.example` para `.env.dev` e preencha com as credenciais de desenvolvimento do seu projeto Firebase e Supabase (o arquivo `.env.dev` já está protegido no `.gitignore`):
   ```bash
   cp .env.example .env.dev
   ```

3. **Subir o ambiente com Docker Compose** *(disponível a partir da conclusão da T05)*:
   ```bash
   docker compose -f docker-compose-dev.yml --env-file .env.dev up --build
   ```
   - Aplicação via Gateway Nginx: `http://localhost`
   - Healthcheck da API: `http://localhost/api/v1/health`

---

## Documentação Complementar

- [Arquitetura e Convenções](ARQUITETURA.md)
- [Política de Segurança e Boas Práticas](SEGURANCA.md)
- [Fluxo Kanban](docs/KANBAN.md)
- [Especificação do MVP](docs/planejamento/especificacao-mvp.md)
- [Backlog de Tasks (T01–T26)](docs/planejamento/backlog-tasks.md)
