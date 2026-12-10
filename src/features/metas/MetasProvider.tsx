import { useCallback, useMemo, useReducer, type ReactNode } from 'react'
import { somarDias, type DataISO } from '@/lib/datas'
import { criarDadosFicticios } from './dados-ficticios'
import { MetasContexto, type EstadoMetas as Estado } from './contexto'
import type { Meta, NovaMeta } from './types'

type Acao =
  | { tipo: 'adicionar-meta'; meta: Meta }
  | { tipo: 'alternar-pausa'; metaId: string; hoje: DataISO }
  | { tipo: 'alternar-tarefa'; metaId: string; hoje: DataISO; registroId: string }

let sequencialId = 0
function gerarId(prefixo: string): string {
  return globalThis.crypto?.randomUUID?.() ?? `${prefixo}-${Date.now()}-${++sequencialId}`
}

function alternarPausa(meta: Meta, hoje: DataISO): Meta {
  if (meta.status === 'ativa') {
    return { ...meta, status: 'pausada', pausas: [...meta.pausas, { inicio: hoje }] }
  }
  const ontem = somarDias(hoje, -1)
  const pausas = meta.pausas
    .map((p) => (p.fim ? p : { ...p, fim: ontem }))
    .filter((p) => p.fim === undefined || p.inicio <= p.fim)
  return { ...meta, status: 'ativa', pausas }
}

function reducer(estado: Estado, acao: Acao): Estado {
  switch (acao.tipo) {
    case 'adicionar-meta':
      return { ...estado, metas: [...estado.metas, acao.meta] }

    case 'alternar-pausa':
      return {
        ...estado,
        metas: estado.metas.map((m) => (m.id === acao.metaId ? alternarPausa(m, acao.hoje) : m)),
      }

    case 'alternar-tarefa': {
      const meta = estado.metas.find((m) => m.id === acao.metaId)
      if (!meta || meta.tipo !== 'diaria' || meta.status === 'pausada') return estado
      const existente = estado.registros.find((r) => r.metaId === acao.metaId && r.data === acao.hoje)
      // Desmarcar apenas remove o registro de hoje: sem alerta, sem registro de falha.
      const registros = existente
        ? estado.registros.filter((r) => r !== existente)
        : [...estado.registros, { id: acao.registroId, metaId: acao.metaId, data: acao.hoje }]
      return { ...estado, registros }
    }
  }
}

export function MetasProvider({ children }: { children: ReactNode }) {
  const [estado, despachar] = useReducer(reducer, undefined, criarDadosFicticios)

  const adicionarMeta = useCallback((nova: NovaMeta, hoje: DataISO) => {
    const meta = { ...nova, id: gerarId('meta'), status: 'ativa', criadaEm: hoje, pausas: [] } as Meta
    despachar({ tipo: 'adicionar-meta', meta })
    return meta
  }, [])

  const alternarPausaMeta = useCallback((metaId: string, hoje: DataISO) => {
    despachar({ tipo: 'alternar-pausa', metaId, hoje })
  }, [])

  const alternarTarefa = useCallback((metaId: string, hoje: DataISO) => {
    despachar({ tipo: 'alternar-tarefa', metaId, hoje, registroId: gerarId('registro') })
  }, [])

  const valor = useMemo(
    () => ({ ...estado, adicionarMeta, alternarPausa: alternarPausaMeta, alternarTarefa }),
    [estado, adicionarMeta, alternarPausaMeta, alternarTarefa],
  )

  return <MetasContexto.Provider value={valor}>{children}</MetasContexto.Provider>
}
