import { CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ORDEM_TIPOS, TIPOS_META } from '@/features/metas/tipos'
import type { TipoMeta } from '@/features/metas/types'

interface SeletorTipoProps {
  valor: TipoMeta | null
  aoMudar: (tipo: TipoMeta) => void
}

export function SeletorTipo({ valor, aoMudar }: SeletorTipoProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 font-serif text-xl font-semibold text-texto">Que tipo de meta?</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {ORDEM_TIPOS.map((tipo) => {
          const config = TIPOS_META[tipo]
          const selecionado = valor === tipo
          return (
            <label
              key={tipo}
              className={cn(
                'relative flex cursor-pointer gap-3 rounded-2xl border-2 bg-superficie p-4 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-marca',
                selecionado ? config.classes.borda : 'border-borda hover:border-borda-forte',
              )}
            >
              <input
                type="radio"
                name="tipo"
                value={tipo}
                checked={selecionado}
                onChange={() => aoMudar(tipo)}
                className="sr-only"
              />
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-xl',
                  config.classes.fundoSuave,
                  config.classes.texto,
                )}
              >
                <config.Icone aria-hidden="true" className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-semibold text-texto">{config.nome}</span>
                <span className="text-sm text-texto-suave">{config.descricao}</span>
                <span className="font-mono text-xs text-texto-suave">Ex.: {config.exemplo}</span>
              </span>
              {selecionado && (
                <CheckCircle2 aria-hidden="true" className={cn('size-5 shrink-0', config.classes.texto)} />
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
