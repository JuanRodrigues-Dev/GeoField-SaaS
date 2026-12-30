# ADR 0002 — Monorepo, Backend em Camadas, Versionamento `/api/v1` e Isolamento Multi-Tenant Server-Side

- **Data:** 2026-12-30
- **Status:** Aceito

## Contexto

O desenvolvimento do **GeoField SaaS** é conduzido por uma equipe de 4 integrantes atuando em paralelo em backend (Java 21 + Spring Boot), frontend (React + TypeScript + Vite + Tailwind CSS + Leaflet) e infraestrutura (Docker Compose + Gateway Nginx em ambiente local; Vercel + Render em produção cloud).

Era necessário definir:
1. Como organizar os módulos no Git para manter contratos alinhados.
2. Como estruturar pacotes no backend e pastas no frontend.
3. Qual convenção de versionamento de rotas adotar entre o proxy Nginx (`/api`) e os contratos REST.
4. Como garantir isolamento multi-tenant rigoroso sem risco de vazamento de dados entre organizações.

## Decisão

1. **Estrutura em Monorepo com Gateway Nginx:**
   - Manter `apps/geofield-backend`, `apps/geofield-frontend`, `gateway/nginx.conf`, `docker-compose-{dev,prod}.yml` e `docs/` em um único repositório.
   - Em desenvolvimento containerizado, o Nginx recebe o tráfego na porta HTTP padrão, roteando `/` para o frontend e `/api` para o backend.

2. **Backend organizado por camadas em `com.geofield`:**
   - Separar responsabilidades nos pacotes `controller`, `service`, `repository`, `model`, `dto` (separado de `model`), `security`, `exception` e `config`.
   - Impôr o fluxo estrito `controller` → `service` → `repository`, proibindo pular camadas ou retornar entidades de `model` diretamente nos endpoints REST.

3. **Frontend organizado por funcionalidades (`features/`):**
   - Agrupar código específico de domínio em `src/features/` (`auth`, `map`, `work-orders`, `dashboard`, `team`), mantendo componentes reutilizados por mais de uma feature em `src/shared/` e centralizando toda comunicação HTTP em `src/api/`.

4. **Prefixo oficial `/api/v1`:**
   - Padronizar todos os endpoints REST do backend sob `/api/v1/...` (ex.: `GET /api/v1/health`, `GET /api/v1/assets`), garantindo compatibilidade direta com o encaminhamento `/api` do Nginx e permitindo evolução futura de contratos.

5. **Isolamento Multi-Tenant Lógico Estritamente Server-Side:**
   - Todas as collections operacionais (`users`, `assets`, `work_orders`), chaves de cache por empresa e diretórios no bucket de storage são particionados logicamente por `tenantId` (identificador da `Organization`).
   - O `tenantId` é resolvido exclusivamente no backend a partir do `firebaseUid` extraído do JWT validado do Firebase Auth. Nenhum endpoint aceita ou confia em `tenantId` enviado pelo cliente via payload, cabeçalho ou query string.

## Alternativas descartadas

- **Repositórios separados (Polyrepo) para frontend e backend:** dificultaria a execução local integrada com um único `docker compose up`, além de exigir sincronização manual de mudanças de contrato e documentação em múltiplos repositórios.
- **Organização do backend por pacotes verticais de feature no MVP:** embora útil em monolitos modulares extensos, a organização por camadas é mais direta para o escopo de 4 entidades principais do MVP e mantém aderência integral ao padrão definido no `ARQUITETURA.md`.
- **Banco de dados ou instância separada por cliente (*Database-per-Tenant*):** inviável em custo e operação para um modelo SaaS B2B hospedado em planos gerenciados do MongoDB Atlas e Redis Cloud.
- **Informar `tenantId` via cabeçalho customizado (`X-Tenant-Id`) enviado pelo cliente:** descartado por abrir superfície para falhas de autorização horizontal (*Insecure Direct Object Reference* / acesso cruzado entre empresas) caso uma rota deixe de revalidar o vínculo do usuário.

## Consequências

- **Positivas:**
  - Fronteiras claras de código que reduzem conflitos de merge entre os 4 integrantes da equipe.
  - Paridade de roteamento entre desenvolvimento local (`http://localhost/api/v1/...` via Nginx) e produção (`VITE_API_BASE_URL` apontando para o serviço no Render).
  - Blindagem estrutural contra falsificação de `tenantId` por clientes mal-intencionados.
- **Negativas / Trade-offs:**
  - Todas as consultas em `repository` e chaves em `service` devem obrigatoriamente incluir o `tenantId` do contexto autenticado, exigindo cobertura de testes automatizados específicos para isolamento entre tenants.
