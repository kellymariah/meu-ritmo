import { Check, Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { DivisaoDiaria } from '../types'

interface ControleEtapasDiariasProps {
  titulo: string
  divisao: DivisaoDiaria
  feitas: number
  aoDefinir: (quantidade: number) => void
}

export function ControleEtapasDiarias({ titulo, divisao, feitas, aoDefinir }: ControleEtapasDiariasProps) {
  const { total, unidade } = divisao

  if (total > 12) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => aoDefinir(feitas - 1)}
          disabled={feitas <= 0}
          aria-label={`Remover 1 de ${titulo}`}
          className="inline-flex size-11 items-center justify-center rounded-full border border-borda-forte bg-superficie text-texto transition-colors hover:bg-fundo disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus aria-hidden="true" className="size-4" />
        </button>
        <span className="min-w-24 text-center font-mono text-xs font-medium text-texto">
          {feitas} de {total} {unidade}
        </span>
        <button
          type="button"
          onClick={() => aoDefinir(feitas + 1)}
          disabled={feitas >= total}
          aria-label={`Marcar mais 1 em ${titulo}`}
          className="inline-flex size-11 items-center justify-center rounded-full bg-diaria-suave text-diaria transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus aria-hidden="true" className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <div role="group" aria-label={`Etapas de ${titulo}`} className="flex flex-wrap gap-1.5">
      {Array.from({ length: total }, (_, indice) => {
        const numero = indice + 1
        const marcada = numero <= feitas
        const proximo = numero === feitas ? numero - 1 : numero
        return (
          <button
            key={numero}
            type="button"
            aria-pressed={marcada}
            aria-label={
              marcada
                ? `Desmarcar ${numero} de ${total} ${unidade} em ${titulo}`
                : `Marcar ${numero} de ${total} ${unidade} em ${titulo}`
            }
            onClick={() => aoDefinir(proximo)}
            className={cn(
              'inline-flex size-9 items-center justify-center rounded-xl border text-xs font-semibold transition-colors',
              marcada
                ? 'border-diaria bg-diaria text-white'
                : 'border-borda-forte bg-superficie text-texto hover:bg-fundo',
            )}
          >
            {marcada ? <Check aria-hidden="true" className="size-4" strokeWidth={2.8} /> : numero}
          </button>
        )
      })}
    </div>
  )
}
