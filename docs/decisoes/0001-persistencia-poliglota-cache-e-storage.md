# ADR 0001 — Persistência Poliglota com MongoDB GeoJSON, Redis, Firebase Auth e Supabase Storage

- **Data:** 2026-12-30
- **Status:** Aceito

## Contexto

O **GeoField SaaS** precisa atender simultaneamente a quatro requisitos técnicos distintos no MVP:
1. Armazenar ativos de rede polimórficos (com atributos técnicos variáveis entre os segmentos `ISP` e `SOLAR`) modelados com três primitivas GeoJSON (`Point`, `LineString` e `Polygon`) e executar consultas espaciais nativas de proximidade (`$geoNear`), contenção (`$geoWithin`) e interseção topológica (`$geoIntersects`).
2. Reduzir a latência de leitura das camadas vetoriais do mapa e dos indicadores gerenciais (KPIs), comprovar em tempo real a origem dos dados para a interface e impedir condições de corrida (*race conditions*) quando dois técnicos tentam assumir a mesma Ordem de Serviço simultaneamente.
3. Gerenciar autenticação, recuperação de senha e verificação obrigatória de e-mail com emissão segura de tokens JWT.
4. Armazenar evidências fotográficas (`BEFORE` e `AFTER`) das Ordens de Serviço de forma privada e isolada por empresa, sem sobrecarregar o banco de dados principal com arquivos binários.

## Decisão

Adotar uma arquitetura de **persistência poliglota**, delegando cada carga de trabalho ao serviço especializado mais adequado:

1. **MongoDB 8.0 (Container local em `dev` / MongoDB Atlas em `prod`):**
   - Banco de dados primário transacional e geoespacial.
   - Uso nativo de objetos GeoJSON com índices compostos `{ tenantId: 1, geometry: "2dsphere" }` em `assets` e `{ tenantId: 1, location: "2dsphere" }` em `work_orders`.
   - Atualização atômica condicional (`status == ABERTA` e `tenantId == currentTenantId`) como garantia durável de concorrência na assunção de OS.

2. **Redis 7.4 (Container local em `dev` / Redis Cloud em `prod`):**
   - Camada de cache distribuído no padrão *Cache-Aside* com chaves isoladas por tenant (`geofield:{tenantId}:assets:all`, `geofield:{tenantId}:kpis`) e cache curto de contexto de autenticação (`geofield:auth:{firebaseUid}`).
   - Invalidação determinística por chave exata nas mutações (proibido o uso de `KEYS *`).
   - Exposição dos cabeçalhos HTTP `X-Cache-Status` (`HIT` | `MISS`) e `X-Response-Time-Ms` nos endpoints cacheados.
   - Primeira camada de trava de concorrência na assunção de OS via lock distribuído (`SET lock:os:{osId} {userId} NX EX 30`).

3. **Firebase Authentication:**
   - Provedor de identidade para cadastro, login, recuperação de senha e envio automático de link de verificação de e-mail.
   - Validação server-side dos tokens JWT pelo backend Spring Boot via Firebase Admin SDK, bloqueando rotas protegidas enquanto `email_verified` for `false`.

4. **Supabase Storage:**
   - Object storage para evidências fotográficas em bucket privado (`geofield-evidences`), organizado por caminho multi-tenant (`/{tenantId}/os/{osId}/{uuid}.{ext}`).
   - Upload multipart validado (`image/jpeg`, `image/png`, `image/webp`, até `5 MB`) e geração de *Signed URLs* temporárias intermediados exclusivamente pelo backend Spring Boot.

## Alternativas descartadas

- **Banco relacional único (PostgreSQL + PostGIS) para todo o domínio:** embora o PostGIS seja uma referência em GIS relacional, exigiria modelagem híbrida com `JSONB` para acomodar atributos polimórficos por tipo de ativo/segmento e ainda demandaria Redis separado para locks distribuídos com TTL e demonstração explícita de arquitetura poliglota cacheada.
- **Armazenamento de fotos no próprio MongoDB (Base64 ou GridFS):** inflaria rapidamente o armazenamento e a memória de trabalho (*working set*) do cluster no MongoDB Atlas, degradando consultas espaciais e transacionais.
- **Autenticação própria com banco local de senhas + servidor SMTP:** aumentaria a superfície de risco de segurança e exigiria infraestrutura extra de entregabilidade de e-mails para confirmação de conta e reset de senha.
- **Bancos embarcados em desenvolvimento (H2 ou MongoDB embarcado):** descartados por não reproduzirem fielmente o comportamento de rede, índices `2dsphere` da versão 8.0 e concorrência real dos containers no Docker Compose.

## Consequências

- **Positivas:**
  - Modelagem natural de documentos GeoJSON alinhada diretamente ao frontend Leaflet.
  - Baixa latência comprovável na interface por meio dos cabeçalhos de telemetria do Redis.
  - Segurança reforçada em identidade (Firebase) e arquivos binários privados com *Signed URLs* (Supabase) sem *vendor lock-in* em uma única nuvem.
- **Negativas / Trade-offs:**
  - Não há transação distribuída única entre MongoDB, Redis, Firebase e Supabase; o backend deve garantir idempotência, tratamento consistente de falhas e invalidação explícita do cache após escritas no MongoDB.
  - Maior número de credenciais externas para configurar por ambiente (mitigado pelo `.env.example` padronizado e injeção exclusiva via variáveis de ambiente).
