# Instruções para agentes — GeoField SaaS

## Contexto
- **Objetivo:** Plataforma web multi-tenant (B2B) de inteligência geoespacial e gestão de operações em campo (*Field Service*) para Provedores de Internet Regionais (ISPs) e Empresas de Energia Solar / Manutenção Elétrica, unificando o cadastro topológico de ativos GeoJSON (`Point`, `LineString`, `Polygon`) com a gestão auditável de Ordens de Serviço (OS).
- **Usuários e perfis:** `GESTOR` (administrador operacional), `TECNICO` (técnico de campo mobile/web) e `COMERCIAL` (consultor comercial para análise de viabilidade).
- **Repositório:** https://github.com/JuanRodrigues-Dev/GeoField-SaaS
- **Stack:** Java 21, Spring Boot 4.1.x, Maven; React 19, TypeScript 5.x, Vite 6, Tailwind CSS 4, Leaflet (`leaflet-geoman`, `leaflet.heat`); MongoDB 8.0 (Atlas / container), Redis 7.4 (Redis Cloud / container), Firebase Auth, Supabase Storage; Docker Compose; Gateway Nginx.

## Escopo e documentação
- **Obrigatório:** leia e siga o `SEGURANCA.md` antes de alterar código ou executar comandos.
- Este arquivo traz as orientações gerais do monorepo.
- Antes de alterar um módulo, leia as instruções locais (quando existentes): `apps/geofield-backend/AGENTS.md` e `apps/geofield-frontend/AGENTS.md`.
- Consulte o `README.md`, `docs/planejamento/` e `docs/decisoes/` (ADRs).
- Leia o `ARQUITETURA.md` e o `AGENT_LOG.md` antes de começar e registre uma entrada ao terminar.
- Em caso de divergência, vale verificar o código, a configuração e o status dos ADRs. Não assuma que documentação antiga está atualizada.
- Preserve a arquitetura existente. Justifique e documente decisões técnicas novas.
- Não sobrescreva nem apague documentação para registrar mudanças; acrescente uma entrada ou um novo ADR.

## Organização e arquitetura
- Estrutura de pastas, nomes e onde cada arquivo fica: siga o `ARQUITETURA.md`. Resumo abaixo.
- `apps/geofield-frontend`: SPA React e TypeScript.
- `apps/geofield-backend`: API Java e Spring Boot.
- `gateway/`: Nginx que encaminha o tráfego ao frontend (`/`) e à API (`/api`).
- `docker-compose-*.yml`: orquestração dos serviços.
- Frontend: `src/features/`, `src/shared/`, `src/api/`, `src/types/`, `src/routes/`.
- Backend por camadas em `com.geofield`: `controller` → `service` → `repository`, com `model/`, `dto/` (separado de `model/`), `exception/`, `security/` e `config/`.
- Controllers delegam regras aos services e expõem DTOs, nunca entidades.
- Prefixo oficial dos endpoints REST: `/api/v1`.
- Mantenha os contratos entre frontend e backend alinhados (endpoints, DTOs, autenticação, versionamento), conferindo no código e nos ADRs.

## Padrões de código e escopo
- Siga o padrão do código próximo antes de criar convenção nova.
- Faça mudanças pequenas e focadas, sem refatorar áreas não relacionadas.
- Reutilize componentes e serviços existentes.
- Não adicione dependências sem necessidade clara e justificada.
- Preserve o comportamento fora do escopo.
- Não invente dados, indicadores ou regras de negócio. Na dúvida, pergunte.

## Segurança e privacidade
- Nunca leia, copie ou exponha `.env` reais, credenciais, tokens ou chaves.
- Configurações sensíveis vão em variáveis de ambiente; exemplos só com valores fictícios.
- Não registre dados pessoais ou sensíveis, senhas ou tokens em logs (inclusive no `AGENT_LOG.md`), erros ou documentação.
- Use somente dados fictícios em exemplos e fixtures.
- Autenticação e autorização são aplicadas no backend; proteção visual no frontend não substitui.
- Isolamento multi-tenant obrigatório: `tenantId` é sempre resolvido no backend a partir do usuário autenticado via JWT do Firebase Auth, nunca aceito via payload ou query string do cliente.
- Ao mexer em autenticação, CORS ou segurança, confira testes e configurações dos dois módulos.

## Testes e verificações
- Consulte os scripts e testes existentes antes de escolher as verificações.
- Backend: testes Maven (`mvn test`). Frontend: scripts do `package.json` (`lint`, `build`, `test`).
- Verifique a área alterada e amplie quando o impacto justificar.
- Não remova nem enfraqueça testes para fazer passar.
- Informe o que foi executado e o resultado; se não executou, diga.
- Não altere dados externos ou persistentes sem autorização.

## Docker e ambiente local
- Consulte o Compose e os Dockerfiles antes de alterar a execução.
- Preserve a separação entre frontend, backend, bancos (MongoDB e Redis) e gateway.
- Use os perfis e variáveis documentados, sem segredos em comandos ou arquivos versionados.
- Não remova volumes, apague dados ou recrie ambientes com perda de estado sem autorização.
- Prefira comandos direcionados ao serviço necessário.

## Git e revisão
- Branches permanentes: `main` (estável) e `development` (integração). Sem commit direto em nenhuma.
- Branch de trabalho sai da `development`: `feature/task-{id}-{descricao}`, `fix/task-{id}-{descricao}` ou `docs/task-{id}-{descricao}` (`{id}` = número da issue).
- PR sempre para a `development`, com o que foi feito, por quê e a referência `#{id}`. Precisa de revisão de outro membro.
- A `main` só recebe PR vindo da `development`.
- Conventional Commits: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`.
- Confira a branch antes de operar. Não crie commits, branches, tags ou PRs sem autorização.
- Nunca invente hashes, commits, PRs, revisões ou issues.
- Antes de concluir, revise o diff: só mudanças da tarefa, sem segredos ou arquivos locais.

## Ambientes e documentação
- Separe por ambiente: `docker-compose-{dev,prod}.yml`, `.env.{dev,prod}` e `application-{dev,prod}.properties`; o comum fica em `application.properties`.
- Versione apenas o `.env.example`.
- Em desenvolvimento local, MongoDB e Redis rodam como serviços do Compose; não use banco embarcado. Em produção cloud, o sistema conecta ao MongoDB Atlas e Redis Cloud (com deploy no Render e Vercel, mantendo `docker-compose-prod.yml` disponível para execução containerizada completa).
- `README.md` com, no mínimo: Sobre, Stack com versões e Guia de instalação.
- Registre a arquitetura e a organização de pacotes escolhidas, o motivo e as alternativas descartadas em `docs/decisoes/`.
- Este arquivo é versionado, entra por PR e não contém credenciais.

## Como responder
- Passo a passo numerado, com como testar e sugestão de commit.
- Em arquivos existentes, altere ou mostre só o necessário.
