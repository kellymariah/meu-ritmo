import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <article
      className={cn('rounded-cartao border border-borda bg-superficie p-4 shadow-sm sm:p-5', className)}
      {...props}
    />
  )
}
