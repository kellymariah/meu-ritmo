import { Check, ChevronRight } from 'lucide-react'
import { urlDetalheMeta } from '@/app/rotas'
import { cn } from '@/lib/cn'
import type { DataISO } from '@/lib/datas'
import { ControleEtapasDiarias } from '@/features/metas/components/ControleEtapasDiarias'
import { SequenciaIndicador } from '@/features/metas/components/SequenciaIndicador'
import { diariaConcluidaNoDia, etapasFeitasNoDia } from '@/features/metas/logica/diaria'
import { calcularSequencia } from '@/features/metas/logica/sequencia'
import type { MetaDiaria, Registro } from '@/features/metas/types'

interface TarefaDoDiaProps {
  meta: MetaDiaria
  registros: Registro[]
  hoje: DataISO
  aoAlternar: (metaId: string) => void
  aoDefinirEtapas: (metaId: string, quantidade: number) => void
}

export function TarefaDoDia({ meta, registros, hoje, aoAlternar, aoDefinirEtapas }: TarefaDoDiaProps) {
  const registrosDoDia = registros.filter((r) => r.metaId === meta.id && r.data === hoje)
  const feita = diariaConcluidaNoDia(meta, registrosDoDia)
  const sequencia = calcularSequencia(meta, registros, hoje)
  const id = `tarefa-${meta.id}`

  if (meta.divisao) {
    const feitas = etapasFeitasNoDia(meta, registrosDoDia)
    const { total, unidade } = meta.divisao
    return (
      <li>
        <div
          className={cn(
            'flex flex-col gap-3 rounded-2xl border px-3 py-3 transition-colors sm:px-4',
            feita ? 'border-diaria bg-diaria-suave' : 'border-borda bg-superficie',
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <a href={urlDetalheMeta(meta.id)} className="font-medium text-texto hover:text-marca hover:underline">
                {meta.titulo}
              </a>
              <SequenciaIndicador sequencia={sequencia} compacto />
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className="font-mono text-xs font-medium text-diaria">
                {feitas} de {total} {unidade}
              </span>
              <a
                href={urlDetalheMeta(meta.id)}
                aria-label={`Abrir detalhes de ${meta.titulo}`}
                className="-mr-2 inline-flex size-9 items-center justify-center rounded-full text-texto-suave transition-colors hover:bg-fundo hover:text-marca"
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>
          <ControleEtapasDiarias
            titulo={meta.titulo}
            divisao={meta.divisao}
            feitas={feitas}
            aoDefinir={(quantidade) => aoDefinirEtapas(meta.id, quantidade)}
          />
        </div>
      </li>
    )
  }

  return (
    <li>
      <div
        className={cn(
          'flex min-h-16 items-center gap-2 rounded-2xl border px-3 py-2.5 transition-colors sm:px-4',
          feita ? 'border-diaria bg-diaria-suave' : 'border-borda bg-superficie hover:border-borda-forte',
        )}
      >
        <label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
          <span className="relative flex size-7 shrink-0 items-center justify-center">
            <input
              id={id}
              type="checkbox"
              checked={feita}
              onChange={() => aoAlternar(meta.id)}
              className="peer size-7 cursor-pointer appearance-none rounded-lg border-2 border-borda-forte bg-superficie transition-colors checked:border-diaria checked:bg-diaria"
            />
            <Check
              aria-hidden="true"
              strokeWidth={3}
              className="pointer-events-none absolute size-4 text-sobre-marca opacity-0 peer-checked:opacity-100"
            />
          </span>
          <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="font-medium text-texto">{meta.titulo}</span>
            <SequenciaIndicador sequencia={sequencia} compacto />
          </span>
        </label>
        <a
          href={urlDetalheMeta(meta.id)}
          aria-label={`Abrir detalhes de ${meta.titulo}`}
          className="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-texto-suave transition-colors hover:bg-fundo hover:text-marca"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </li>
  )
}
