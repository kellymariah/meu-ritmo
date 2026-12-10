import { criarDadosFicticios } from './dados-ficticios'
import type { EstadoMetas } from './contexto'

const CHAVE_STORAGE = 'meu-ritmo:v1'

function ehEstadoValido(valor: unknown): valor is EstadoMetas {
  if (!valor || typeof valor !== 'object') return false
  const candidato = valor as Partial<EstadoMetas>
  return Array.isArray(candidato.metas) && Array.isArray(candidato.registros)
}

export function carregarEstado(): EstadoMetas {
  try {
    const salvo = window.localStorage.getItem(CHAVE_STORAGE)
    if (!salvo) return criarDadosFicticios()
    const dados: unknown = JSON.parse(salvo)
    if (ehEstadoValido(dados)) return dados
  } catch {
    // Storage indisponível (ex.: navegação privada) ou JSON inválido.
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
