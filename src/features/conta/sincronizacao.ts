import { supabase } from '@/lib/supabase'
import { validarEstado } from '@/features/metas/armazenamento'
import type { EstadoMetas } from '@/features/metas/contexto'

const TABELA = 'estado_usuario'

export interface LeituraNuvem {
  encontrado: boolean
  estado: EstadoMetas | null
  atualizadoEm?: string
}

export type ResultadoEnvioNuvem = { atualizadoEm: string; conflito: false } | { conflito: true }

export async function buscarEstadoNuvem(userId: string): Promise<LeituraNuvem> {
  if (!supabase) return { encontrado: false, estado: null }
  const { data, error } = await supabase
    .from(TABELA)
    .select('dados, atualizado_em')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return { encontrado: false, estado: null }

  return {
    encontrado: true,
    estado: validarEstado(data.dados),
    atualizadoEm: typeof data.atualizado_em === 'string' ? data.atualizado_em : undefined,
  }
}

export async function salvarEstadoNuvem(
  userId: string,
  estado: EstadoMetas,
  opcoes?: { baseNuvemEm?: string; forcar?: boolean },
): Promise<ResultadoEnvioNuvem> {
  if (!supabase) throw new Error('Supabase não configurado')
  const agora = new Date().toISOString()

  if (opcoes?.forcar) {
    const { data, error } = await supabase
      .from(TABELA)
      .upsert({ user_id: userId, dados: estado, atualizado_em: agora }, { onConflict: 'user_id' })
      .select('atualizado_em')
      .single()
    if (error) throw new Error(error.message)
    return {
      atualizadoEm: typeof data?.atualizado_em === 'string' ? data.atualizado_em : agora,
      conflito: false,
    }
  }

  if (opcoes?.baseNuvemEm) {
    const { data, error } = await supabase
      .from(TABELA)
      .update({ dados: estado, atualizado_em: agora })
      .eq('user_id', userId)
      .eq('atualizado_em', opcoes.baseNuvemEm)
      .select('atualizado_em')
      .maybeSingle()

    if (error) throw new Error(error.message)
    if (!data) return { conflito: true }
    return {
      atualizadoEm: typeof data.atualizado_em === 'string' ? data.atualizado_em : agora,
      conflito: false,
    }
  }

  const { data, error } = await supabase
    .from(TABELA)
    .insert({ user_id: userId, dados: estado, atualizado_em: agora })
    .select('atualizado_em')
    .single()

  if (error) {
    if (error.code === '23505') return { conflito: true }
    throw new Error(error.message)
  }
  return {
    atualizadoEm: typeof data?.atualizado_em === 'string' ? data.atualizado_em : agora,
    conflito: false,
  }
}
