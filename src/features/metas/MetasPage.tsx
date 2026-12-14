import { CheckCircle2, Plus } from 'lucide-react'
import { Card } from '@/components/ui'
import { useHoje } from '@/hooks/useHoje'
import { MetaCard } from './components/MetaCard'
import { ORDEM_TIPOS } from './tipos'
import type { Meta } from './types'
import { useMetas } from './useMetas'

const porTipo = (a: Meta, b: Meta) => ORDEM_TIPOS.indexOf(a.tipo) - ORDEM_TIPOS.indexOf(b.tipo)

export function MetasPage({ aviso }: { aviso?: string }) {
  const hoje = useHoje()
  const {
    metas,
    registros,
    alternarPausa,
    alternarTarefa,
    definirEtapasTarefa,
    registrarProgresso,
    desfazerUltimoRegistro,
  } = useMetas()
  const ativas = metas.filter((m) => m.status === 'ativa').sort(porTipo)
  const pausadas = metas.filter((m) => m.status === 'pausada').sort(porTipo)

  const grupos = [
    { id: 'ativas', titulo: 'Em andamento', metas: ativas },
    { id: 'pausadas', titulo: 'Em pausa', metas: pausadas },
  ].filter((g) => g.metas.length > 0)

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs tracking-wide text-texto-suave uppercase">
            {metas.length} {metas.length === 1 ? 'meta' : 'metas'}
          </p>
          <h1 className="text-3xl font-semibold sm:text-4xl">Suas metas</h1>
        </div>
        <a
          href="#/nova"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-marca px-5 text-sm font-semibold text-sobre-marca hover:bg-marca-escura"
        >
          <Plus aria-hidden="true" className="size-4" />
          Nova meta
        </a>
      </header>

      {aviso && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-2xl bg-marca-suave px-4 py-3 text-sm font-medium text-marca"
        >
          <CheckCircle2 aria-hidden="true" className="size-5 shrink-0" />
          {aviso}
        </p>
      )}

      {grupos.length === 0 && (
        <Card className="flex flex-col items-start gap-3">
          <p className="text-sm text-texto-suave">
            Você ainda não tem metas cadastradas. Crie uma quando quiser começar.
          </p>
        </Card>
      )}

      {grupos.map((grupo) => (
        <section key={grupo.id} aria-labelledby={`grupo-${grupo.id}`} className="flex flex-col gap-4">
          <h2 id={`grupo-${grupo.id}`} className="text-xl font-semibold">
            {grupo.titulo}
          </h2>
          {grupo.id === 'pausadas' && (
            <p className="-mt-2 text-sm text-texto-suave">
              Metas em pausa guardam a sequência. Retome quando fizer sentido para você.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {grupo.metas.map((meta) => (
              <MetaCard
                key={meta.id}
                meta={meta}
                registros={registros}
                hoje={hoje}
                aoAlternarPausa={(id) => alternarPausa(id, hoje)}
                aoRegistrarProgresso={(id, dados) => registrarProgresso(id, hoje, dados)}
                aoDesfazerRegistro={(id) => desfazerUltimoRegistro(id, hoje)}
                aoAlternarTarefa={(id) => alternarTarefa(id, hoje)}
                aoDefinirEtapas={(id, quantidade) => definirEtapasTarefa(id, hoje, quantidade)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
