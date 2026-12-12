import { criarDadosFicticios } from './dados-ficticios'
import type { EstadoMetas } from './contexto'

export const CHAVE_STORAGE = 'meu-ritmo:v1'

export function analisarEstado(texto: string | null): EstadoMetas | null {
  if (!texto) return null
  try {
    const dados: unknown = JSON.parse(texto)
    if (!dados || typeof dados !== 'object') return null
    const candidato = dados as Partial<EstadoMetas>
    if (!Array.isArray(candidato.metas) || !Array.isArray(candidato.registros)) return null
    if (candidato.revisoes !== undefined && !Array.isArray(candidato.revisoes)) return null
    return {
      metas: candidato.metas,
      registros: candidato.registros,
      revisoes: candidato.revisoes ?? [],
    }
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
  return { ...criarDadosFicticios(), revisoes: [] }
}

export function salvarEstado(estado: EstadoMetas): void {
  try {
    window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado))
  } catch {
    // Ignora falhas de cota ou restrições de privacidade sem interromper o uso.
  }
}
