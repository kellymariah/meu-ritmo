import type { MetaDiaria, Registro } from '../types'

export function etapasFeitasNoDia(meta: MetaDiaria, registrosDoDia: Registro[]): number {
  if (!meta.divisao) return registrosDoDia.length > 0 ? 1 : 0
  const ultimo = registrosDoDia.at(-1)
  if (!ultimo) return 0
  const valor = ultimo.valor ?? meta.divisao.total
  return Math.min(meta.divisao.total, Math.max(0, valor))
}

export function diariaConcluidaNoDia(meta: MetaDiaria, registrosDoDia: Registro[]): boolean {
  const total = meta.divisao?.total ?? 1
  return etapasFeitasNoDia(meta, registrosDoDia) >= total
}
