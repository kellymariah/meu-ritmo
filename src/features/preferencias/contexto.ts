import { createContext } from 'react'

export type Tema = 'sistema' | 'claro' | 'escuro'
export type TamanhoTexto = 'padrao' | 'grande' | 'extra'

export interface Preferencias {
  tema: Tema
  tamanhoTexto: TamanhoTexto
  altoContraste: boolean
  reduzirAnimacoes: boolean
}

export interface ContextoPreferencias extends Preferencias {
  temaEfetivo: 'claro' | 'escuro'
  definirTema: (tema: Tema) => void
  alternarTemaRapido: () => void
  definirTamanhoTexto: (tamanho: TamanhoTexto) => void
  definirAltoContraste: (ativo: boolean) => void
  definirReduzirAnimacoes: (ativo: boolean) => void
}

export const CHAVE_PREFERENCIAS = 'meu-ritmo:preferencias:v1'

export const PREFERENCIAS_PADRAO: Preferencias = {
  tema: 'sistema',
  tamanhoTexto: 'padrao',
  altoContraste: false,
  reduzirAnimacoes: false,
}

export const ContextoPreferencias = createContext<ContextoPreferencias | null>(null)
