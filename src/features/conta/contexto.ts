import { createContext } from 'react'
import type { User } from '@supabase/supabase-js'

export type StatusSincronizacao = 'local' | 'sincronizando' | 'sincronizado' | 'erro'

export interface ResultadoAuth {
  erro?: string
  precisaConfirmarEmail?: boolean
}

export interface ValorAuthContexto {
  configurado: boolean
  carregando: boolean
  usuario: User | null
  entrarComEmail: (email: string, senha: string) => Promise<ResultadoAuth>
  criarContaComEmail: (email: string, senha: string) => Promise<ResultadoAuth>
  entrarComGoogle: () => Promise<ResultadoAuth>
  enviarRecuperacaoSenha: (email: string) => Promise<ResultadoAuth>
  sair: () => Promise<void>
  excluirConta: () => Promise<ResultadoAuth>
}

export const AuthContexto = createContext<ValorAuthContexto | null>(null)
