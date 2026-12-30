# Instruções Locais — `apps/geofield-backend`

> Complementa o `AGENTS.md`, `SEGURANCA.md` e `ARQUITETURA.md` da raiz do monorepo.

## Stack do Módulo
- **Java 21 LTS** + **Spring Boot 4.1.x** + **Maven** (via `./mvnw` ou `.\mvnw.cmd`).
- Starters modulares do Spring Boot 4: `webmvc`, `validation`, `data-mongodb`, `data-redis` e respectivos starters `*-test`.
- Propriedades de conexão do MongoDB seguem o namespace do Spring Boot 4 (`spring.mongodb.uri` e `spring.mongodb.database`).

## Arquitetura em Camadas (`com.geofield`)
- `controller/`: Endpoints REST sob `/api/v1/...`. Recebem DTOs validados (`@Valid`) e devolvem DTOs — nunca entidades de `model/`.
- `service/`: Regras de negócio, cache *Cache-Aside* no Redis, locks distribuídos e integrações externas.
- `repository/`: Interfaces e consultas tipadas do Spring Data MongoDB (`Criteria` / `Aggregation`).
- `model/`: Documentos MongoDB (`@Document`) e enums de domínio.
- `dto/`: Objetos `Request` e `Response` separados de `model/`.
- `security/`: Validação server-side do JWT Firebase Auth, verificação de `email_verified`, RBAC e contexto do `tenantId`.
- `exception/`: Exceções de domínio e `GlobalExceptionHandler` (sem expor stack trace ao cliente).
- `config/`: Beans de infraestrutura (CORS, Clock, Firebase, Redis, Storage).

## Regras Críticas
1. Nunca pule camadas (`controller` → `service` → `repository`).
2. Nunca aceite `tenantId` enviado pelo cliente em payloads, headers ou query strings.
3. Nunca utilize `KEYS *` no Redis nem bancos embarcados (H2 / Embedded Mongo).
4. Nos testes de slice com Spring Boot 4, utilize `org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest` e `@MockitoBean`.

## Como Testar
```powershell
cd apps/geofield-backend
.\mvnw.cmd test
```
