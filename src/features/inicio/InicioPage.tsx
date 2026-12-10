import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { useHoje } from '@/hooks/useHoje'
import { BlocoHoje } from '@/features/hoje/components/BlocoHoje'
import { MetaCard } from '@/features/metas/components/MetaCard'
import { useMetas } from '@/features/metas/useMetas'
import type { Meta, TipoMeta } from '@/features/metas/types'

const TIPOS_EM_DESTAQUE: TipoMeta[] = ['quantitativa', 'frequencia', 'financeira']

function destaquePorTipo(metas: Meta[]): Meta[] {
  return TIPOS_EM_DESTAQUE.flatMap((tipo) => {
    const doTipo = metas.filter((m) => m.tipo === tipo)
    const escolhida = doTipo.find((m) => m.status === 'ativa') ?? doTipo[0]
    return escolhida ? [escolhida] : []
  })
}

export function InicioPage({ aviso }: { aviso?: string }) {
  const hoje = useHoje()
  const { metas, registros, alternarPausa, registrarProgresso, desfazerUltimoRegistro } = useMetas()
  const destaques = destaquePorTipo(metas)

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs tracking-wide text-texto-suave uppercase">Seu ritmo</p>
        <h1 className="text-3xl font-semibold sm:text-4xl">Um passo de cada vez</h1>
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

      <BlocoHoje hoje={hoje} />

      <section aria-labelledby="metas-titulo" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="metas-titulo" className="text-2xl font-semibold">
            Suas metas
          </h2>
          <a
            href="#/metas"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-marca hover:underline"
          >
            Ver todas
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {destaques.map((meta) => (
            <MetaCard
              key={meta.id}
              meta={meta}
              registros={registros}
              hoje={hoje}
              aoAlternarPausa={(id) => alternarPausa(id, hoje)}
              aoRegistrarProgresso={(id, dados) => registrarProgresso(id, hoje, dados)}
              aoDesfazerRegistro={(id) => desfazerUltimoRegistro(id, hoje)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
