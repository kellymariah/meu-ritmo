import type { DataISO } from '@/lib/datas'

export type TipoMeta = 'quantitativa' | 'frequencia' | 'financeira' | 'diaria'

export type StatusMeta = 'ativa' | 'pausada'

export type Periodo = 'semana' | 'mes'

/** Intervalo em que a meta ficou pausada. Sem `fim`, a pausa continua. */
export interface Pausa {
  inicio: DataISO
  fim?: DataISO
}

interface MetaBase {
  id: string
  tipo: TipoMeta
  titulo: string
  status: StatusMeta
  criadaEm: DataISO
  /** Períodos pausados não quebram a sequência. */
  pausas: Pausa[]
}

/** Ex.: guardar R$ 3.000 até junho, correr 50 km até uma data. */
export interface MetaQuantitativa extends MetaBase {
  tipo: 'quantitativa'
  unidade: string
  valorInicial: number
  valorAlvo: number
  prazo: DataISO
}

/** Ex.: treinar 3x por semana por 30 min, sair de casa 1x por semana. */
export interface MetaFrequencia extends MetaBase {
  tipo: 'frequencia'
  vezes: number
  periodo: Periodo
  duracaoMinutos?: number
}

/** Limite de gasto para uma categoria em um período. */
export interface MetaFinanceira extends MetaBase {
  tipo: 'financeira'
  categoria: string
  limite: number
  periodo: Periodo
}

export interface DivisaoDiaria {
  total: number
  /** Ex.: "copos", "páginas", "vezes". */
  unidade: string
}

/** Tarefa do dia: zera à meia-noite, sem acumular pendências. */
export interface MetaDiaria extends MetaBase {
  tipo: 'diaria'
  /** Opcional: divide a tarefa em etapas marcáveis no dia (ex.: 8 copos). */
  divisao?: DivisaoDiaria
}

export type Meta = MetaQuantitativa | MetaFrequencia | MetaFinanceira | MetaDiaria

export type MetaPorTipo<T extends TipoMeta> = Extract<Meta, { tipo: T }>

export interface Registro {
  id: string
  metaId: string
  data: DataISO
  /**
   * Quantitativa: valor medido na data (ex.: saldo guardado).
   * Financeira: valor gasto. Diária com divisão: etapas concluídas no dia.
   */
  valor?: number
  duracaoMinutos?: number
}

/** Dados de uma nova meta, antes de receber id, status e datas. */
export type NovaMeta =
  | Omit<MetaQuantitativa, 'id' | 'status' | 'criadaEm' | 'pausas'>
  | Omit<MetaFrequencia, 'id' | 'status' | 'criadaEm' | 'pausas'>
  | Omit<MetaFinanceira, 'id' | 'status' | 'criadaEm' | 'pausas'>
  | Omit<MetaDiaria, 'id' | 'status' | 'criadaEm' | 'pausas'>
