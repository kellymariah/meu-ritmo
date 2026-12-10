import { Flame, PauseCircle, Sparkles, Sprout, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { plural } from '@/lib/formatar'
import type { Unidade } from '../logica/periodos'
import type { Sequencia } from '../logica/sequencia'

const UNIDADES: Record<Unidade, [string, string]> = {
  dia: ['dia', 'dias'],
  semana: ['semana', 'semanas'],
  mes: ['mês', 'meses'],
}

const RECOMECO: Record<Unidade, string> = {
  dia: 'Hoje é um bom dia para recomeçar',
  semana: 'Esta semana é um bom recomeço',
  mes: 'Este mês é um bom recomeço',
}

export function textoSequencia({ atual, unidade, estado }: Sequencia): string {
  const [singular, pluralForma] = UNIDADES[unidade]
  const quantidade = plural(atual, singular, pluralForma)
  switch (estado) {
    case 'seguindo':
      return `Sequência: ${quantidade}`
    case 'recomeco':
      return RECOMECO[unidade]
    case 'inicio':
      return 'Sua sequência começa aqui'
    case 'pausada':
      return atual > 0 ? `Em pausa · sequência de ${quantidade} guardada` : 'Em pausa'
  }
}

const ESTILOS: Record<Sequencia['estado'], { Icone: LucideIcon; texto: string; fundo: string }> = {
  seguindo: { Icone: Flame, texto: 'text-marca', fundo: 'bg-marca-suave' },
  recomeco: { Icone: Sprout, texto: 'text-recomeco', fundo: 'bg-recomeco-suave' },
  inicio: { Icone: Sparkles, texto: 'text-marca', fundo: 'bg-marca-suave' },
  pausada: { Icone: PauseCircle, texto: 'text-texto-suave', fundo: 'bg-fundo' },
}

interface SequenciaIndicadorProps {
  sequencia: Sequencia
  /** Sem fundo nem espaçamento, para uso dentro de listas. */
  compacto?: boolean
}

export function SequenciaIndicador({ sequencia, compacto = false }: SequenciaIndicadorProps) {
  const { Icone, texto, fundo } = ESTILOS[sequencia.estado]
  return (
    <p
      className={cn(
        'inline-flex items-center gap-1.5 font-mono text-xs font-medium',
        texto,
        !compacto && cn('rounded-full px-2.5 py-1', fundo),
      )}
    >
      <Icone aria-hidden="true" className="size-3.5 shrink-0" />
      {textoSequencia(sequencia)}
    </p>
  )
}
