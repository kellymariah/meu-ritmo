import { createContext } from 'react'
import type { DataISO } from '@/lib/datas'
import type { Meta, NovaMeta, Registro } from './types'

export interface EstadoMetas {
  metas: Meta[]
  registros: Registro[]
}

export interface DadosRegistro {
  valor?: number
  duracaoMinutos?: number
}

export interface ValorMetasContexto extends EstadoMetas {
  adicionarMeta: (nova: NovaMeta, hoje: DataISO) => Meta
  alternarPausa: (metaId: string, hoje: DataISO) => void
  alternarTarefa: (metaId: string, hoje: DataISO) => void
  definirEtapasTarefa: (metaId: string, hoje: DataISO, quantidade: number) => void
  registrarProgresso: (metaId: string, hoje: DataISO, dados?: DadosRegistro) => void
  desfazerUltimoRegistro: (metaId: string, hoje: DataISO) => void
}

export const MetasContexto = createContext<ValorMetasContexto | null>(null)
