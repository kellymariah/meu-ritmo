import { cn } from '@/lib/cn'

export interface ProgressBarProps {
  /** Entre 0 e 1. */
  valor: number
  rotulo: string
  /** Texto lido por leitores de tela, ex.: "R$ 1.250 de R$ 3.000". */
  textoValor?: string
  classeBarra?: string
  classeTrilho?: string
  className?: string
}

export function ProgressBar({
  valor,
  rotulo,
  textoValor,
  classeBarra = 'bg-marca',
  classeTrilho = 'bg-marca-suave',
  className,
}: ProgressBarProps) {
  const porcentagem = Math.round(Math.min(1, Math.max(0, valor)) * 100)
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={porcentagem}
      aria-valuetext={textoValor ?? `${porcentagem}%`}
      className={cn('h-2.5 w-full overflow-hidden rounded-full', classeTrilho, className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', classeBarra)}
        style={{ width: `${porcentagem}%` }}
      />
    </div>
  )
}
