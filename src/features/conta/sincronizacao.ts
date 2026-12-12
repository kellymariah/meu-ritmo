import { supabase } from '@/lib/supabase'
import { validarEstado } from '@/features/metas/armazenamento'
import type { EstadoMetas } from '@/features/metas/contexto'

const TABELA = 'estado_usuario'

export interface LeituraNuvem {
  encontrado: boolean
  estado: EstadoMetas | null
  atualizadoEm?: string
}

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

export async function salvarEstadoNuvem(userId: string, estado: EstadoMetas): Promise<string> {
  if (!supabase) throw new Error('Supabase não configurado')
  const atualizadoEm = new Date().toISOString()
  const { error } = await supabase.from(TABELA).upsert(
    {
      user_id: userId,
      dados: estado,
      atualizado_em: atualizadoEm,
    },
    { onConflict: 'user_id' },
  )
  if (error) throw new Error(error.message)
  return atualizadoEm
}
