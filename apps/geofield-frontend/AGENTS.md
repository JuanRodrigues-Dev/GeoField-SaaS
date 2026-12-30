# Instruções Locais — `apps/geofield-frontend`

> Complementa o `AGENTS.md`, `SEGURANCA.md` e `ARQUITETURA.md` da raiz do monorepo.

## Stack do Módulo
- **React 19** + **TypeScript 7** + **Vite 8** + **Tailwind CSS 4** + **React Router 7**.
- **Qualidade e Testes:** `oxlint` (`npm run lint`), `vitest` + `@testing-library/react` (`npm run test`) e `tsc -b && vite build` (`npm run build`).

## Organização de Pastas (`src/`)
- `features/`: Uma pasta por domínio (`system-status/`, e nas próximas fases `auth/`, `map/`, `work-orders/`, `dashboard/`, `team/`), contendo `components/`, `hooks/` e tipos exclusivos da feature.
- `shared/`: Componentes visuais, layout (`AppShell`), utilitários e configuração de testes compartilhados por múltiplas features.
- `api/`: Cliente HTTP centralizado (`httpClient.ts`) e módulos por recurso (`healthApi.ts`, etc.).
- `types/`: Interfaces e tipos globais compartilhados entre camadas/features.
- `routes/`: Definição central de rotas (`AppRoutes.tsx`) e futuros guards de autenticação/RBAC.

## Regras Críticas
1. **Sem `fetch` direto em componentes ou hooks:** toda chamada HTTP deve residir em `src/api/`.
2. **Nomenclatura:** componentes e arquivos `.tsx` em `PascalCase`; hooks customizados iniciados por `use`.
3. **TypeScript estrito (`verbatimModuleSyntax` + `erasableSyntaxOnly`):** use `import type` para tipos e evite `enum` ou *parameter properties* em construtores (prefira *union types* e propriedades explícitas de classe).
4. **Segurança no cliente:** variáveis `VITE_*` são públicas no bundle final — nunca inclua segredos de backend (`SUPABASE_SERVICE_ROLE_KEY`, chaves privadas Firebase, URIs de banco) no frontend.

## Como Validar
```powershell
cd apps/geofield-frontend
npm run lint
npm run test
npm run build
```
