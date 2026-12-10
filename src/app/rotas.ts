import { useEffect, useState } from 'react'
import { Home, ListChecks, PlusCircle, type LucideIcon } from 'lucide-react'

export type Rota = 'inicio' | 'metas' | 'nova-meta'

export interface ItemNavegacao {
  rota: Rota
  href: string
  rotulo: string
  Icone: LucideIcon
}

export const NAVEGACAO: ItemNavegacao[] = [
  { rota: 'inicio', href: '#/', rotulo: 'Início', Icone: Home },
  { rota: 'metas', href: '#/metas', rotulo: 'Metas', Icone: ListChecks },
  { rota: 'nova-meta', href: '#/nova', rotulo: 'Nova meta', Icone: PlusCircle },
]

function rotaAtual(): Rota {
  return NAVEGACAO.find((item) => item.href === (window.location.hash || '#/'))?.rota ?? 'inicio'
}

export function navegar(rota: Rota): void {
  const item = NAVEGACAO.find((i) => i.rota === rota)
  if (item) window.location.hash = item.href
}

/**
 * Roteamento por hash: funciona offline com o shell em cache e em qualquer
 * hospedagem estática, sem dependência de roteador.
 */
export function useRota(): Rota {
  const [rota, setRota] = useState(rotaAtual)

  useEffect(() => {
    const aoMudar = () => setRota(rotaAtual())
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  return rota
}
