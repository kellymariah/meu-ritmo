import type { DataISO } from '@/lib/datas'
import type { Meta, Registro } from '../types'
import { diariaConcluidaNoDia } from './diaria'
import {
  estaPausadaEm,
  intervaloAnterior,
  intervaloDe,
  registrosNoIntervalo,
  somaValores,
  type Intervalo,
  type Unidade,
} from './periodos'

/**
 * - `seguindo`: há uma sequência em andamento.
 * - `recomeco`: já houve registros, mas a sequência voltou a zero. Mostramos um convite ao recomeço, nunca culpa.
 * - `inicio`: ainda não há histórico.
 * - `pausada`: a meta está em pausa; a sequência fica guardada.
 */
export type EstadoSequencia = 'seguindo' | 'recomeco' | 'inicio' | 'pausada'

export interface Sequencia {
  atual: number
  unidade: Unidade
  estado: EstadoSequencia
}

const LIMITE_PERIODOS = 1000

function unidadeDa(meta: Meta): Unidade {
  switch (meta.tipo) {
    case 'diaria':
      return 'dia'
    case 'quantitativa':
      return 'semana'
    case 'frequencia':
    case 'financeira':
      return meta.periodo
  }
}

function cumpriu(meta: Meta, doPeriodo: Registro[]): boolean {
  switch (meta.tipo) {
    case 'diaria':
      return diariaConcluidaNoDia(meta, doPeriodo)
    case 'quantitativa':
      return doPeriodo.length > 0
    case 'frequencia':
      return doPeriodo.length >= meta.vezes
    case 'financeira':
      return somaValores(doPeriodo) <= meta.limite
  }
}

/**
 * Conta períodos consecutivos cumpridos, do atual para trás.
 * O período atual ainda está em aberto: se não foi cumprido, não quebra a sequência.
 * Períodos pausados não quebram a sequência.
 */
export function calcularSequencia(meta: Meta, registros: Registro[], hoje: DataISO): Sequencia {
  const unidade = unidadeDa(meta)
  const daMeta = registros.filter((r) => r.metaId === meta.id)
  const primeiro = intervaloDe(meta.criadaEm, unidade)

  const atualIntervalo = intervaloDe(hoje, unidade)
  let atual = 0
  let intervalo: Intervalo = atualIntervalo

  for (let i = 0; i < LIMITE_PERIODOS && intervalo.inicio >= primeiro.inicio; i++) {
    const ehAtual = i === 0
    // Para limites de gasto, o período atual só conta quando termina.
    const podeContar = !ehAtual || meta.tipo !== 'financeira'
    if (podeContar && cumpriu(meta, registrosNoIntervalo(daMeta, intervalo))) atual++
    else if (!ehAtual && !estaPausadaEm(meta, intervalo, hoje)) break
    intervalo = intervaloAnterior(intervalo, unidade)
  }

  let estado: EstadoSequencia
  if (meta.status === 'pausada') estado = 'pausada'
  else if (atual > 0) estado = 'seguindo'
  else if (daMeta.some((r) => r.data < atualIntervalo.inicio)) estado = 'recomeco'
  else estado = 'inicio'

  return { atual, unidade, estado }
}
