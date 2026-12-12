import { useEffect, useState } from 'react'
import { CalendarCheck2, Home, ListChecks, PlusCircle, type LucideIcon } from 'lucide-react'

export type Rota = 'inicio' | 'metas' | 'revisao' | 'nova-meta'

export type RotaAtual =
  | { pagina: 'inicio' }
  | { pagina: 'metas' }
  | { pagina: 'revisao' }
  | { pagina: 'nova-meta' }
  | { pagina: 'detalhe-meta'; metaId: string }
  | { pagina: 'conta' }

export interface ItemNavegacao {
  rota: Rota
  href: string
  rotulo: string
  Icone: LucideIcon
}

export const NAVEGACAO: ItemNavegacao[] = [
  { rota: 'inicio', href: '#/', rotulo: 'Início', Icone: Home },
  { rota: 'metas', href: '#/metas', rotulo: 'Metas', Icone: ListChecks },
  { rota: 'revisao', href: '#/revisao', rotulo: 'Revisão', Icone: CalendarCheck2 },
  { rota: 'nova-meta', href: '#/nova', rotulo: 'Nova meta', Icone: PlusCircle },
]

export function urlDetalheMeta(metaId: string): string {
  return `#/metas/${encodeURIComponent(metaId)}`
}

export function rotaNavegacao(atual: RotaAtual): Rota | 'conta' {
  if (atual.pagina === 'detalhe-meta') return 'metas'
  return atual.pagina
}

function rotaAtual(): RotaAtual {
  const hash = window.location.hash || '#/'
  if (hash === '#/conta') return { pagina: 'conta' }
  if (hash.startsWith('#/metas/')) {
    const bruto = hash.slice('#/metas/'.length)
    if (bruto) {
      try {
        return { pagina: 'detalhe-meta', metaId: decodeURIComponent(bruto) }
      } catch {
        return { pagina: 'detalhe-meta', metaId: bruto }
      }
    }
  }
  const encontrada = NAVEGACAO.find((item) => item.href === hash)?.rota ?? 'inicio'
  return { pagina: encontrada }
}

export function navegar(rota: Rota): void {
  const item = NAVEGACAO.find((i) => i.rota === rota)
  if (item) window.location.hash = item.href
}

export function navegarDetalheMeta(metaId: string): void {
  window.location.hash = urlDetalheMeta(metaId)
}

/**
 * Roteamento por hash: funciona offline com o shell em cache e em qualquer
 * hospedagem estática, sem dependência de roteador.
 */
export function useRota(): RotaAtual {
  const [rota, setRota] = useState(rotaAtual)

  useEffect(() => {
    const aoMudar = () => setRota(rotaAtual())
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  return rota
}
