import { criarDadosFicticios } from './dados-ficticios'
import type { EstadoMetas } from './contexto'

export const CHAVE_STORAGE = 'meu-ritmo:v1'
export const CHAVE_SYNC_META = 'meu-ritmo:sync:v1'

export interface MetadadosSync {
  userId: string
  baseNuvemEm?: string
  pendente: boolean
}

export function validarEstado(dados: unknown): EstadoMetas | null {
  if (!dados || typeof dados !== 'object') return null
  const candidato = dados as Partial<EstadoMetas>
  if (!Array.isArray(candidato.metas) || !Array.isArray(candidato.registros)) return null
  if (candidato.revisoes !== undefined && !Array.isArray(candidato.revisoes)) return null
  return {
    metas: candidato.metas,
    registros: candidato.registros,
    revisoes: candidato.revisoes ?? [],
  }
}

export function analisarEstado(texto: string | null): EstadoMetas | null {
  if (!texto) return null
  try {
    return validarEstado(JSON.parse(texto))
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

export function carregarMetadadosSync(): MetadadosSync | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE_SYNC_META)
    if (!bruto) return null
    const dados: unknown = JSON.parse(bruto)
    if (!dados || typeof dados !== 'object') return null
    const candidato = dados as Partial<MetadadosSync>
    if (typeof candidato.userId !== 'string' || typeof candidato.pendente !== 'boolean') return null
    return {
      userId: candidato.userId,
      baseNuvemEm: typeof candidato.baseNuvemEm === 'string' ? candidato.baseNuvemEm : undefined,
      pendente: candidato.pendente,
    }
  } catch {
    return null
  }
}

export function salvarMetadadosSync(meta: MetadadosSync): void {
  try {
    window.localStorage.setItem(CHAVE_SYNC_META, JSON.stringify(meta))
  } catch {
    // Ignora falhas de cota ou restrições de privacidade.
  }
}

export function limparEstado(): void {
  try {
    window.localStorage.removeItem(CHAVE_STORAGE)
    window.localStorage.removeItem(CHAVE_SYNC_META)
  } catch {
    // Ignora restrições de privacidade.
  }
}
