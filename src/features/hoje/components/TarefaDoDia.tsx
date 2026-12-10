import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { DataISO } from '@/lib/datas'
import { SequenciaIndicador } from '@/features/metas/components/SequenciaIndicador'
import { calcularSequencia } from '@/features/metas/logica/sequencia'
import type { MetaDiaria, Registro } from '@/features/metas/types'

interface TarefaDoDiaProps {
  meta: MetaDiaria
  registros: Registro[]
  hoje: DataISO
  aoAlternar: (metaId: string) => void
}

export function TarefaDoDia({ meta, registros, hoje, aoAlternar }: TarefaDoDiaProps) {
  const feita = registros.some((r) => r.metaId === meta.id && r.data === hoje)
  const sequencia = calcularSequencia(meta, registros, hoje)
  const id = `tarefa-${meta.id}`

  return (
    <li>
      <label
        htmlFor={id}
        className={cn(
          'flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors sm:px-4',
          feita ? 'border-diaria bg-diaria-suave' : 'border-borda bg-superficie hover:border-borda-forte',
        )}
      >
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
            className="pointer-events-none absolute size-4 text-white opacity-0 peer-checked:opacity-100"
          />
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span className="font-medium text-texto">{meta.titulo}</span>
          <SequenciaIndicador sequencia={sequencia} compacto />
        </span>
      </label>
    </li>
  )
}
