import {
  estaEntre,
  inicioDaSemana,
  inicioDoMes,
  somarDias,
  somarMeses,
  type DataISO,
} from '@/lib/datas'
import type { Meta, Periodo, Registro } from '../types'

export type Unidade = 'dia' | Periodo

export interface Intervalo {
  inicio: DataISO
  fim: DataISO
}

export function intervaloDe(data: DataISO, unidade: Unidade): Intervalo {
  if (unidade === 'dia') return { inicio: data, fim: data }
  if (unidade === 'semana') {
    const inicio = inicioDaSemana(data)
    return { inicio, fim: somarDias(inicio, 6) }
  }
  const inicio = inicioDoMes(data)
  return { inicio, fim: somarDias(somarMeses(inicio, 1), -1) }
}

export function intervaloAnterior(intervalo: Intervalo, unidade: Unidade): Intervalo {
  return intervaloDe(somarDias(intervalo.inicio, -1), unidade)
}

export function estaPausadaEm(meta: Meta, intervalo: Intervalo, hoje: DataISO): boolean {
  return meta.pausas.some((pausa) => {
    const fim = pausa.fim ?? hoje
    return pausa.inicio <= intervalo.fim && fim >= intervalo.inicio
  })
}

export function registrosNoIntervalo(registros: Registro[], intervalo: Intervalo): Registro[] {
  return registros.filter((r) => estaEntre(r.data, intervalo.inicio, intervalo.fim))
}

export function somaValores(registros: Registro[]): number {
  return registros.reduce((total, r) => total + (r.valor ?? 0), 0)
}
