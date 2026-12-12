import type { DataISO } from '@/lib/datas'
import type { Periodo } from '@/features/metas/types'

export type PeriodoRevisao = Periodo

export type SentimentoRevisao = 'leve' | 'constante' | 'corrido' | 'recomeco'

export interface Revisao {
  id: string
  periodo: PeriodoRevisao
  inicio: DataISO
  fim: DataISO
  criadaEm: DataISO
  sentimento?: SentimentoRevisao
  funcionou: string
  ajustar: string
}

export type NovaRevisao = Omit<Revisao, 'id' | 'criadaEm'>

export const SENTIMENTOS_REVISAO: { valor: SentimentoRevisao; rotulo: string }[] = [
  { valor: 'leve', rotulo: 'Leve' },
  { valor: 'constante', rotulo: 'Constante' },
  { valor: 'corrido', rotulo: 'Corrido' },
  { valor: 'recomeco', rotulo: 'Recomeço' },
]
