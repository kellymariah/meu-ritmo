import { criarDadosFicticios } from './dados-ficticios'
import type { EstadoMetas } from './contexto'

export const CHAVE_STORAGE = 'meu-ritmo:v1'

function ehEstadoValido(valor: unknown): valor is EstadoMetas {
  if (!valor || typeof valor !== 'object') return false
  const candidato = valor as Partial<EstadoMetas>
  return Array.isArray(candidato.metas) && Array.isArray(candidato.registros)
}

export function analisarEstado(texto: string | null): EstadoMetas | null {
  if (!texto) return null
  try {
    const dados: unknown = JSON.parse(texto)
    return ehEstadoValido(dados) ? dados : null
  } catch {
    return null
  }
}

export function carregarEstado(): EstadoMetas {
  try {
    const estado = analisarEstado(window.localStorage.getItem(CHAVE_STORAGE))
    if (estado) return estado
  } catch {
    // Storage indisponível (ex.: navegação privada).
  }
  return criarDadosFicticios()
}

export function salvarEstado(estado: EstadoMetas): void {
  try {
    window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado))
  } catch {
    // Ignora falhas de cota ou restrições de privacidade sem interromper o uso.
  }
}
