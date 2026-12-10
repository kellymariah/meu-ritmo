import type { ButtonHTMLAttributes } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icone: LucideIcon
  /** Nome acessível obrigatório, já que o botão só tem ícone. */
  rotulo: string
}

export function IconButton({ icone: Icone, rotulo, className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={rotulo}
      title={rotulo}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-texto-suave transition-colors hover:bg-fundo hover:text-texto',
        className,
      )}
      {...props}
    >
      <Icone aria-hidden="true" className="size-5" />
    </button>
  )
}
