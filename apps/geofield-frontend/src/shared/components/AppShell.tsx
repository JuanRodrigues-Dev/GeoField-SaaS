import type { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30"
            >
              GF
            </span>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white">
                GeoField SaaS
              </h1>
              <p className="text-xs text-slate-400">
                Inteligência Geoespacial &amp; Gestão de Operações em Campo
              </p>
            </div>
          </div>

          <span className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
            MVP Multi-Tenant • API v1
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>

      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        GeoField SaaS — Persistência Poliglota (MongoDB GeoJSON • Redis • Firebase Auth • Supabase Storage)
      </footer>
    </div>
  );
}
