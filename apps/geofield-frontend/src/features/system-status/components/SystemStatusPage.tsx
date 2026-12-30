import { useSystemHealth } from '../hooks/useSystemHealth';

export function SystemStatusPage() {
  const { loading, health, errorMessage, refresh } = useSystemHealth();

  const isHealthy = health?.status === 'UP';

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Fundação &amp; Infraestrutura
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Status Operacional da Plataforma
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Verificação de conectividade com o endpoint público{' '}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">
                GET /api/v1/health
              </code>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Verificando...' : 'Atualizar status'}
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-5">
          {loading && (
            <p className="text-sm text-slate-400" role="status">
              Consultando disponibilidade da API Spring Boot...
            </p>
          )}

          {!loading && isHealthy && health && (
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-400">Estado da API</p>
                <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  {health.status}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Serviço</p>
                <p className="mt-1 text-sm font-medium text-slate-100">{health.service}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Versão</p>
                <p className="mt-1 text-sm font-mono text-slate-200">{health.version}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Timestamp UTC</p>
                <p className="mt-1 text-sm font-mono text-slate-300">{health.timestamp}</p>
              </div>
            </div>
          )}

          {!loading && errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
            >
              <p className="font-semibold text-amber-300">Backend indisponível no momento</p>
              <p className="mt-1 text-xs text-amber-200/90">{errorMessage}</p>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h3 className="text-sm font-semibold text-white">Motor Geoespacial GeoJSON</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Cadastro vetorial de ativos (<code className="text-slate-300">Point</code>,{' '}
            <code className="text-slate-300">LineString</code> e{' '}
            <code className="text-slate-300">Polygon</code>) com consultas{' '}
            <code className="text-slate-300">$geoNear</code>,{' '}
            <code className="text-slate-300">$geoWithin</code> e{' '}
            <code className="text-slate-300">$geoIntersects</code>.
          </p>
        </article>

        <article className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h3 className="text-sm font-semibold text-white">Ordens de Serviço &amp; Evidências</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Atendimento em campo com trava de concorrência em dupla camada (Redis + MongoDB) e
            fotos privadas via Signed URLs no Supabase Storage.
          </p>
        </article>

        <article className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h3 className="text-sm font-semibold text-white">Isolamento Multi-Tenant &amp; RBAC</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Autenticação JWT via Firebase Auth com perfis{' '}
            <code className="text-slate-300">GESTOR</code>,{' '}
            <code className="text-slate-300">TECNICO</code> e{' '}
            <code className="text-slate-300">COMERCIAL</code> isolados por empresa.
          </p>
        </article>
      </section>
    </div>
  );
}
