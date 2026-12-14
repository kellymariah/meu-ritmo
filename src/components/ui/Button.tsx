import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Variante = 'primario' | 'secundario' | 'fantasma'

const VARIANTES: Record<Variante, string> = {
  primario: 'bg-marca text-sobre-marca hover:bg-marca-escura',
  secundario: 'border border-borda-forte bg-superficie text-texto hover:bg-fundo',
  fantasma: 'text-texto-suave hover:bg-fundo hover:text-texto',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
}

export function Button({ variante = 'primario', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTES[variante],
        className,
      )}
      {...props}
    />
  )
}
