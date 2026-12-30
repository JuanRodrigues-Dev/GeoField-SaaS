# ADR 0003 — Onboarding via `inviteCode`, Matriz RBAC com Três Perfis e Evidência `AFTER` Opcional na OS

- **Data:** 2026-12-30
- **Status:** Aceito

## Contexto

Durante a consolidação da especificação do MVP do **GeoField SaaS**, três pontos de regra de negócio e arquitetura de segurança precisavam ser fechados antes da implementação:
1. Manter o terceiro perfil `COMERCIAL` na matriz RBAC ou restringir o MVP apenas a `GESTOR` e `TECNICO`.
2. Definir o mecanismo de entrada de novos membros em uma organização existente utilizando Firebase Authentication sem depender de infraestrutura própria de envio de e-mails (SMTP).
3. Definir se a transição de uma Ordem de Serviço para o status `CONCLUIDA` deveria exigir obrigatoriamente ao menos uma foto do tipo `AFTER`.

## Decisão

1. **Manter os três perfis na Matriz RBAC (`GESTOR`, `TECNICO` e `COMERCIAL`):**
   - `GESTOR`: administração da organização e membros, CRUD de ativos GeoJSON, simulações espaciais, abertura/cancelamento/execução de OS e acesso completo ao dashboard e telemetria.
   - `TECNICO`: leitura de ativos, consultas espaciais operacionais, assunção (`claim`), upload de evidências e conclusão de OS, além de visão restrita de indicadores de suas OS.
   - `COMERCIAL`: acesso somente leitura às camadas do mapa e execução de consultas de viabilidade comercial por proximidade (`$geoNear` com distância em metros), sem permissão de criação ou edição de ativos e OS.

2. **Onboarding self-service via `inviteCode` + ajuste de perfil pelo `GESTOR`:**
   - No endpoint `POST /api/v1/auth/register`, o usuário autenticado no Firebase pode criar uma nova `Organization` (tornando-se `GESTOR` e gerando um `inviteCode` único para a empresa) **ou** informar um `inviteCode` válido para ingressar em uma organização existente.
   - Para impedir escalonamento de privilégio, todo cadastro realizado via `inviteCode` recebe **obrigatoriamente** o perfil inicial `TECNICO` no servidor (qualquer campo `role` enviado pelo cliente é ignorado/inexistente no DTO de ingresso).
   - O `GESTOR` visualiza o `inviteCode` da sua empresa e gerencia os membros via `GET /api/v1/users` e `PATCH /api/v1/users/{id}`, podendo alternar o perfil de membros entre `TECNICO` e `COMERCIAL` ou ativar/desativar contas (`active`).

3. **Evidência fotográfica `AFTER` opcional para conclusão de OS:**
   - O backend e o frontend oferecem suporte completo ao upload e visualização segura de evidências `BEFORE` e `AFTER`, mas o endpoint `PATCH /api/v1/work-orders/{id}/status` permite a transição para `CONCLUIDA` mesmo sem foto `AFTER` anexada.

## Alternativas descartadas

- **Simplificar o RBAC para apenas `GESTOR` e `TECNICO`:** descartado porque eliminaria a demonstração de um dos diferenciais comerciais centrais do produto (equipe de vendas consultando viabilidade técnica em tempo real sem risco de alterar a topologia da rede).
- **Criação direta de usuários pelo `GESTOR` no backend via Firebase Admin SDK (`POST /api/v1/users`):** descartada para o MVP porque o Firebase Admin SDK cria a credencial no servidor, mas não envia e-mail automático de boas-vindas, senha temporária ou link de verificação, o que obrigaria a configurar e manter um provedor SMTP externo.
- **Permitir escolha de `role` no formulário público com `inviteCode`:** descartada por vulnerabilidade de segurança, pois qualquer colaborador em posse do código da empresa poderia se registrar como `GESTOR`.
- **Tornar foto `AFTER` obrigatória para concluir OS:** descartada para manter fluidez operacional em chamados resolvidos sem intervenção física visível ou sob conectividade móvel limitada em campo.

## Consequências

- **Positivas:**
  - Fluxo de criação de senha, confirmação de e-mail (`sendEmailVerification`) e recuperação de conta 100% tratado nativamente pelo Firebase Client SDK sem servidor de e-mail adicional.
  - Prevenção garantida contra auto-atribuição do perfil `GESTOR` no ingresso por convite.
  - Menor atrito operacional na demonstração e no uso em campo do ciclo de vida das Ordens de Serviço.
- **Negativas / Trade-offs:**
  - Um novo consultor comercial ingressa inicialmente como `TECNICO` e depende de uma ação rápida do `GESTOR` (`PATCH /api/v1/users/{id}`) para ter seu perfil ajustado para `COMERCIAL`.
