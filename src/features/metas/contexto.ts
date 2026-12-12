import { createContext } from 'react'
import type { DataISO } from '@/lib/datas'
import type { StatusSincronizacao } from '@/features/conta/contexto'
import type { NovaRevisao, Revisao } from '@/features/revisao/types'
import type { Meta, NovaMeta, Registro } from './types'

export interface EstadoMetas {
  metas: Meta[]
  registros: Registro[]
  revisoes: Revisao[]
}

export interface DadosRegistro {
  valor?: number
  duracaoMinutos?: number
}

export interface ValorMetasContexto extends EstadoMetas {
  adicionarMeta: (nova: NovaMeta, hoje: DataISO) => Meta
  editarMeta: (metaId: string, atualizacao: NovaMeta) => void
  excluirMeta: (metaId: string) => void
  alternarPausa: (metaId: string, hoje: DataISO) => void
  alternarTarefa: (metaId: string, hoje: DataISO) => void
  definirEtapasTarefa: (metaId: string, hoje: DataISO, quantidade: number) => void
  registrarProgresso: (metaId: string, hoje: DataISO, dados?: DadosRegistro) => void
  desfazerUltimoRegistro: (metaId: string, hoje: DataISO) => void
  excluirRegistro: (registroId: string) => void
  salvarRevisao: (nova: NovaRevisao, hoje: DataISO) => void
  excluirRevisao: (revisaoId: string) => void
  statusSincronizacao: StatusSincronizacao
  ultimaSincronizacao?: string
  erroSincronizacao?: string
  conflitoSincronizacao: boolean
  pendenciasNaoSincronizadas: boolean
  sincronizarAgora: () => Promise<void>
  recarregarDaNuvem: () => Promise<void>
  sobrescreverNuvem: () => Promise<void>
}

export const MetasContexto = createContext<ValorMetasContexto | null>(null)
