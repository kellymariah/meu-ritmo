import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { somarDias, type DataISO } from '@/lib/datas'
import type { StatusSincronizacao } from '@/features/conta/contexto'
import { buscarEstadoNuvem, salvarEstadoNuvem } from '@/features/conta/sincronizacao'
import { useAuth } from '@/features/conta/useAuth'
import {
  analisarEstado,
  carregarEstado,
  carregarMetadadosSync,
  CHAVE_STORAGE,
  limparEstado,
  salvarEstado,
  salvarMetadadosSync,
} from './armazenamento'
import { MetasContexto, type DadosRegistro, type EstadoMetas as Estado } from './contexto'
import type { NovaRevisao, Revisao } from '@/features/revisao/types'
import type { Meta, NovaMeta, Registro } from './types'

type Acao =
  | { tipo: 'adicionar-meta'; meta: Meta }
  | { tipo: 'editar-meta'; metaId: string; atualizacao: NovaMeta }
  | { tipo: 'excluir-meta'; metaId: string }
  | { tipo: 'alternar-pausa'; metaId: string; hoje: DataISO }
  | { tipo: 'alternar-tarefa'; metaId: string; hoje: DataISO; registroId: string }
  | { tipo: 'definir-etapas-tarefa'; metaId: string; hoje: DataISO; quantidade: number; registroId: string }
  | { tipo: 'registrar-progresso'; metaId: string; hoje: DataISO; registroId: string; dados?: DadosRegistro }
  | { tipo: 'desfazer-ultimo-registro'; metaId: string; hoje: DataISO }
  | { tipo: 'excluir-registro'; registroId: string }
  | { tipo: 'salvar-revisao'; revisao: Revisao }
  | { tipo: 'excluir-revisao'; revisaoId: string }
  | { tipo: 'sincronizar-estado'; estado: Estado }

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

function criarRegistro(meta: Meta, id: string, hoje: DataISO, dados?: DadosRegistro): Registro | null {
  switch (meta.tipo) {
    case 'quantitativa':
      if (dados?.valor === undefined || !Number.isFinite(dados.valor)) return null
      return { id, metaId: meta.id, data: hoje, valor: dados.valor }
    case 'frequencia': {
      const duracao = dados?.duracaoMinutos ?? meta.duracaoMinutos
      return {
        id,
        metaId: meta.id,
        data: hoje,
        ...(duracao !== undefined ? { duracaoMinutos: duracao } : {}),
      }
    }
    case 'financeira':
      if (dados?.valor === undefined || !Number.isFinite(dados.valor) || dados.valor <= 0) return null
      return { id, metaId: meta.id, data: hoje, valor: dados.valor }
    case 'diaria':
      return { id, metaId: meta.id, data: hoje }
  }
}

function reducer(estado: Estado, acao: Acao): Estado {
  switch (acao.tipo) {
    case 'adicionar-meta':
      return { ...estado, metas: [...estado.metas, acao.meta] }

    case 'editar-meta': {
      const atual = estado.metas.find((m) => m.id === acao.metaId)
      if (!atual || atual.tipo !== acao.atualizacao.tipo) return estado
      const atualizada = {
        ...acao.atualizacao,
        id: atual.id,
        status: atual.status,
        criadaEm: atual.criadaEm,
        pausas: atual.pausas,
      } as Meta
      return {
        ...estado,
        metas: estado.metas.map((m) => (m.id === acao.metaId ? atualizada : m)),
      }
    }

    case 'excluir-meta':
      return {
        ...estado,
        metas: estado.metas.filter((m) => m.id !== acao.metaId),
        registros: estado.registros.filter((r) => r.metaId !== acao.metaId),
      }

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

    case 'definir-etapas-tarefa': {
      const meta = estado.metas.find((m) => m.id === acao.metaId)
      if (!meta || meta.tipo !== 'diaria' || meta.status === 'pausada' || !meta.divisao) return estado
      const quantidade = Math.min(meta.divisao.total, Math.max(0, Math.round(acao.quantidade)))
      const semHoje = estado.registros.filter((r) => !(r.metaId === acao.metaId && r.data === acao.hoje))
      const registros =
        quantidade === 0
          ? semHoje
          : [...semHoje, { id: acao.registroId, metaId: acao.metaId, data: acao.hoje, valor: quantidade }]
      return { ...estado, registros }
    }

    case 'registrar-progresso': {
      const meta = estado.metas.find((m) => m.id === acao.metaId)
      if (!meta || meta.status === 'pausada') return estado
      const registro = criarRegistro(meta, acao.registroId, acao.hoje, acao.dados)
      if (!registro) return estado
      return { ...estado, registros: [...estado.registros, registro] }
    }

    case 'desfazer-ultimo-registro': {
      let indice = -1
      for (let i = estado.registros.length - 1; i >= 0; i--) {
        const r = estado.registros[i]
        if (r.metaId === acao.metaId && r.data === acao.hoje) {
          indice = i
          break
        }
      }
      if (indice === -1) return estado
      const registros = [...estado.registros.slice(0, indice), ...estado.registros.slice(indice + 1)]
      return { ...estado, registros }
    }

    case 'excluir-registro':
      return {
        ...estado,
        registros: estado.registros.filter((r) => r.id !== acao.registroId),
      }

    case 'salvar-revisao': {
      const existente = estado.revisoes.find(
        (r) => r.periodo === acao.revisao.periodo && r.inicio === acao.revisao.inicio,
      )
      const revisoes = existente
        ? estado.revisoes.map((r) =>
            r.id === existente.id
              ? { ...acao.revisao, id: existente.id, criadaEm: existente.criadaEm }
              : r,
          )
        : [...estado.revisoes, acao.revisao]
      return { ...estado, revisoes }
    }

    case 'excluir-revisao':
      return {
        ...estado,
        revisoes: estado.revisoes.filter((r) => r.id !== acao.revisaoId),
      }

    case 'sincronizar-estado':
      return acao.estado
  }
}

function mesmoInstante(a?: string, b?: string): boolean {
  if (!a || !b) return false
  if (a === b) return true
  const ta = Date.parse(a)
  const tb = Date.parse(b)
  return Number.isFinite(ta) && Number.isFinite(tb) && ta === tb
}

export function MetasProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const userId = usuario?.id ?? null
  const [estado, despachar] = useReducer(reducer, undefined, carregarEstado)
  const [statusSincronizacao, setStatusSincronizacao] = useState<StatusSincronizacao>('local')
  const [ultimaSincronizacao, setUltimaSincronizacao] = useState<string>()
  const [erroSincronizacao, setErroSincronizacao] = useState<string>()
  const [conflitoSincronizacao, setConflitoSincronizacao] = useState(false)
  const [pendenciasNaoSincronizadas, setPendenciasNaoSincronizadas] = useState(false)

  const estadoRef = useRef(estado)
  estadoRef.current = estado

  const userIdAtualRef = useRef<string | null>(userId)
  userIdAtualRef.current = userId
  const geracaoSessaoRef = useRef(0)

  const estadoAnterior = useRef(estado)
  const versaoLocalRef = useRef(0)
  const versaoSincronizadaRef = useRef(0)
  const envioEmAndamentoGeracaoRef = useRef<number | null>(null)
  const timerEnvioRef = useRef<number | undefined>(undefined)

  const sincronizadoExternamente = useRef(false)
  const ignorarProximoEnvio = useRef(false)
  const nuvemProntaPara = useRef<string | null>(null)
  const baseNuvemEmRef = useRef<string | undefined>(undefined)
  const usuarioAnterior = useRef<string | null>(null)
  const conflitoRef = useRef(conflitoSincronizacao)
  conflitoRef.current = conflitoSincronizacao
  const pendenciasRef = useRef(pendenciasNaoSincronizadas)
  pendenciasRef.current = pendenciasNaoSincronizadas

  const sessaoValida = useCallback((uid: string, geracao: number) => {
    return userIdAtualRef.current === uid && geracaoSessaoRef.current === geracao
  }, [])

  const marcarConflito = useCallback((uid: string) => {
    nuvemProntaPara.current = uid
    conflitoRef.current = true
    pendenciasRef.current = true
    setConflitoSincronizacao(true)
    setPendenciasNaoSincronizadas(true)
    setStatusSincronizacao('erro')
    setErroSincronizacao(
      'Outro aparelho salvou alterações mais recentes na nuvem. Escolha qual versão manter.',
    )
  }, [])

  const registrarBaseNuvem = useCallback((uid: string, atualizadoEm: string, versaoEnviada: number) => {
    baseNuvemEmRef.current = atualizadoEm
    nuvemProntaPara.current = uid
    versaoSincronizadaRef.current = versaoEnviada
    const aindaPendente = versaoLocalRef.current !== versaoEnviada
    pendenciasRef.current = aindaPendente
    salvarMetadadosSync({ userId: uid, baseNuvemEm: atualizadoEm, pendente: aindaPendente })
    setPendenciasNaoSincronizadas(aindaPendente)
    setConflitoSincronizacao(false)
    conflitoRef.current = false
    setErroSincronizacao(undefined)
    setUltimaSincronizacao(atualizadoEm)
    if (!aindaPendente) {
      setStatusSincronizacao('sincronizado')
    }
  }, [])

  const enviarFilaParaNuvem = useCallback(
    async (uid: string, geracao: number) => {
      if (envioEmAndamentoGeracaoRef.current === geracao || conflitoRef.current) return
      envioEmAndamentoGeracaoRef.current = geracao
      try {
        while (
          sessaoValida(uid, geracao) &&
          !conflitoRef.current &&
          (versaoLocalRef.current !== versaoSincronizadaRef.current || pendenciasRef.current)
        ) {
          const versaoEnviada = versaoLocalRef.current
          const snapshot = estadoRef.current
          setStatusSincronizacao('sincronizando')
          setErroSincronizacao(undefined)

          const envio = await salvarEstadoNuvem(uid, snapshot, {
            baseNuvemEm: baseNuvemEmRef.current,
          })
          if (!sessaoValida(uid, geracao)) return

          if (envio.conflito) {
            marcarConflito(uid)
            return
          }
          registrarBaseNuvem(uid, envio.atualizadoEm, versaoEnviada)
        }
      } catch {
        if (!sessaoValida(uid, geracao)) return
        setStatusSincronizacao('erro')
        setErroSincronizacao(
          'Sem conexão com a nuvem. Suas alterações seguem salvas neste aparelho.',
        )
      } finally {
        if (envioEmAndamentoGeracaoRef.current === geracao) {
          envioEmAndamentoGeracaoRef.current = null
        }
      }
    },
    [sessaoValida, marcarConflito, registrarBaseNuvem],
  )

  const carregarESincronizar = useCallback(
    async (uid: string, geracao: number) => {
      setStatusSincronizacao('sincronizando')
      setErroSincronizacao(undefined)
      try {
        const leitura = await buscarEstadoNuvem(uid)
        if (!sessaoValida(uid, geracao)) return

        const metaLocal = carregarMetadadosSync()
        const temPendenciaLocal = Boolean(
          (metaLocal && metaLocal.userId === uid && metaLocal.pendente) ||
            versaoLocalRef.current !== versaoSincronizadaRef.current,
        )

        if (leitura.encontrado && leitura.estado) {
          if (temPendenciaLocal) {
            if (mesmoInstante(leitura.atualizadoEm, metaLocal?.baseNuvemEm)) {
              baseNuvemEmRef.current = leitura.atualizadoEm
              nuvemProntaPara.current = uid
              pendenciasRef.current = true
              await enviarFilaParaNuvem(uid, geracao)
            } else {
              marcarConflito(uid)
            }
          } else {
            const atualizadoEm = leitura.atualizadoEm ?? new Date().toISOString()
            ignorarProximoEnvio.current = true
            despachar({ tipo: 'sincronizar-estado', estado: leitura.estado })
            registrarBaseNuvem(uid, atualizadoEm, versaoLocalRef.current)
          }
          return
        }

        baseNuvemEmRef.current = undefined
        nuvemProntaPara.current = uid
        pendenciasRef.current = true
        await enviarFilaParaNuvem(uid, geracao)
      } catch {
        if (!sessaoValida(uid, geracao)) return
        setStatusSincronizacao('erro')
        setErroSincronizacao('Sem conexão com a nuvem. Suas alterações seguem salvas neste aparelho.')
      }
    },
    [sessaoValida, enviarFilaParaNuvem, marcarConflito, registrarBaseNuvem],
  )

  useEffect(() => {
    if (sincronizadoExternamente.current) {
      sincronizadoExternamente.current = false
      return
    }
    salvarEstado(estado)
  }, [estado])

  useEffect(() => {
    function aoMudarStorage(evento: StorageEvent) {
      if (evento.key !== CHAVE_STORAGE) return
      const novoEstado = analisarEstado(evento.newValue)
      if (!novoEstado) return
      sincronizadoExternamente.current = true
      ignorarProximoEnvio.current = true
      despachar({ tipo: 'sincronizar-estado', estado: novoEstado })
    }
    window.addEventListener('storage', aoMudarStorage)
    return () => window.removeEventListener('storage', aoMudarStorage)
  }, [])

  useEffect(() => {
    const anterior = usuarioAnterior.current
    usuarioAnterior.current = userId
    geracaoSessaoRef.current += 1
    const geracao = geracaoSessaoRef.current
    window.clearTimeout(timerEnvioRef.current)

    if (!userId) {
      nuvemProntaPara.current = null
      baseNuvemEmRef.current = undefined
      conflitoRef.current = false
      pendenciasRef.current = false
      versaoSincronizadaRef.current = versaoLocalRef.current
      setStatusSincronizacao('local')
      setUltimaSincronizacao(undefined)
      setErroSincronizacao(undefined)
      setConflitoSincronizacao(false)
      setPendenciasNaoSincronizadas(false)
      if (anterior) {
        limparEstado()
        sincronizadoExternamente.current = true
        ignorarProximoEnvio.current = true
        despachar({ tipo: 'sincronizar-estado', estado: carregarEstado() })
      }
      return
    }

    const metaLocal = carregarMetadadosSync()
    if (metaLocal?.userId === userId) {
      baseNuvemEmRef.current = metaLocal.baseNuvemEm
      pendenciasRef.current = metaLocal.pendente
      setPendenciasNaoSincronizadas(metaLocal.pendente)
    } else {
      baseNuvemEmRef.current = undefined
      pendenciasRef.current = false
      setPendenciasNaoSincronizadas(false)
    }

    void carregarESincronizar(userId, geracao)
  }, [userId, carregarESincronizar])

  useEffect(() => {
    if (estadoAnterior.current === estado) return
    estadoAnterior.current = estado

    if (!userId) return
    if (ignorarProximoEnvio.current) {
      ignorarProximoEnvio.current = false
      return
    }

    versaoLocalRef.current += 1
    pendenciasRef.current = true
    salvarMetadadosSync({
      userId,
      baseNuvemEm: baseNuvemEmRef.current,
      pendente: true,
    })
    setPendenciasNaoSincronizadas(true)

    if (nuvemProntaPara.current !== userId || conflitoRef.current) return

    const geracao = geracaoSessaoRef.current
    window.clearTimeout(timerEnvioRef.current)
    timerEnvioRef.current = window.setTimeout(() => {
      if (!sessaoValida(userId, geracao)) return
      void enviarFilaParaNuvem(userId, geracao)
    }, 600)
  }, [estado, userId, sessaoValida, enviarFilaParaNuvem])

  const sincronizarAgora = useCallback(async () => {
    if (!userId || conflitoRef.current) return
    const geracao = geracaoSessaoRef.current
    window.clearTimeout(timerEnvioRef.current)
    if (nuvemProntaPara.current !== userId || !pendenciasRef.current) {
      await carregarESincronizar(userId, geracao)
      return
    }
    await enviarFilaParaNuvem(userId, geracao)
  }, [userId, carregarESincronizar, enviarFilaParaNuvem])

  const recarregarDaNuvem = useCallback(async () => {
    if (!userId) return
    const geracao = geracaoSessaoRef.current
    window.clearTimeout(timerEnvioRef.current)
    setStatusSincronizacao('sincronizando')
    setErroSincronizacao(undefined)
    try {
      const leitura = await buscarEstadoNuvem(userId)
      if (!sessaoValida(userId, geracao)) return
      if (leitura.encontrado && leitura.estado) {
        ignorarProximoEnvio.current = true
        despachar({ tipo: 'sincronizar-estado', estado: leitura.estado })
        registrarBaseNuvem(
          userId,
          leitura.atualizadoEm ?? new Date().toISOString(),
          versaoLocalRef.current,
        )
      } else {
        conflitoRef.current = false
        setConflitoSincronizacao(false)
        setStatusSincronizacao('sincronizado')
      }
    } catch {
      if (!sessaoValida(userId, geracao)) return
      setStatusSincronizacao('erro')
      setErroSincronizacao('Não foi possível carregar os dados da nuvem agora.')
    }
  }, [userId, sessaoValida, registrarBaseNuvem])

  const sobrescreverNuvem = useCallback(async () => {
    if (!userId) return
    const geracao = geracaoSessaoRef.current
    const versaoEnviada = versaoLocalRef.current
    window.clearTimeout(timerEnvioRef.current)
    setStatusSincronizacao('sincronizando')
    setErroSincronizacao(undefined)
    try {
      const envio = await salvarEstadoNuvem(userId, estadoRef.current, { forcar: true })
      if (!sessaoValida(userId, geracao)) return
      if (!envio.conflito) {
        registrarBaseNuvem(userId, envio.atualizadoEm, versaoEnviada)
        if (versaoLocalRef.current !== versaoEnviada) {
          void enviarFilaParaNuvem(userId, geracao)
        }
      }
    } catch {
      if (!sessaoValida(userId, geracao)) return
      setStatusSincronizacao('erro')
      setErroSincronizacao('Não foi possível enviar os dados deste aparelho agora.')
    }
  }, [userId, sessaoValida, registrarBaseNuvem, enviarFilaParaNuvem])

  useEffect(() => {
    if (!userId) return
    const geracao = geracaoSessaoRef.current
    const aoVoltarOnline = () => {
      if ((statusSincronizacao === 'erro' || pendenciasRef.current) && !conflitoRef.current) {
        void sincronizarAgora()
      }
    }
    const aoFicarVisivel = () => {
      if (
        document.visibilityState === 'visible' &&
        nuvemProntaPara.current === userId &&
        !pendenciasRef.current &&
        !conflitoRef.current
      ) {
        void carregarESincronizar(userId, geracao)
      }
    }
    window.addEventListener('online', aoVoltarOnline)
    document.addEventListener('visibilitychange', aoFicarVisivel)
    return () => {
      window.removeEventListener('online', aoVoltarOnline)
      document.removeEventListener('visibilitychange', aoFicarVisivel)
    }
  }, [userId, statusSincronizacao, sincronizarAgora, carregarESincronizar])

  const adicionarMeta = useCallback((nova: NovaMeta, hoje: DataISO) => {
    const meta = { ...nova, id: gerarId('meta'), status: 'ativa', criadaEm: hoje, pausas: [] } as Meta
    despachar({ tipo: 'adicionar-meta', meta })
    return meta
  }, [])

  const editarMeta = useCallback((metaId: string, atualizacao: NovaMeta) => {
    despachar({ tipo: 'editar-meta', metaId, atualizacao })
  }, [])

  const excluirMeta = useCallback((metaId: string) => {
    despachar({ tipo: 'excluir-meta', metaId })
  }, [])

  const alternarPausaMeta = useCallback((metaId: string, hoje: DataISO) => {
    despachar({ tipo: 'alternar-pausa', metaId, hoje })
  }, [])

  const alternarTarefa = useCallback((metaId: string, hoje: DataISO) => {
    despachar({ tipo: 'alternar-tarefa', metaId, hoje, registroId: gerarId('registro') })
  }, [])

  const definirEtapasTarefa = useCallback((metaId: string, hoje: DataISO, quantidade: number) => {
    despachar({
      tipo: 'definir-etapas-tarefa',
      metaId,
      hoje,
      quantidade,
      registroId: gerarId('registro'),
    })
  }, [])

  const registrarProgresso = useCallback((metaId: string, hoje: DataISO, dados?: DadosRegistro) => {
    despachar({ tipo: 'registrar-progresso', metaId, hoje, registroId: gerarId('registro'), dados })
  }, [])

  const desfazerUltimoRegistro = useCallback((metaId: string, hoje: DataISO) => {
    despachar({ tipo: 'desfazer-ultimo-registro', metaId, hoje })
  }, [])

  const excluirRegistro = useCallback((registroId: string) => {
    despachar({ tipo: 'excluir-registro', registroId })
  }, [])

  const salvarRevisao = useCallback((nova: NovaRevisao, hoje: DataISO) => {
    const revisao: Revisao = { ...nova, id: gerarId('revisao'), criadaEm: hoje }
    despachar({ tipo: 'salvar-revisao', revisao })
  }, [])

  const excluirRevisao = useCallback((revisaoId: string) => {
    despachar({ tipo: 'excluir-revisao', revisaoId })
  }, [])

  const valor = useMemo(
    () => ({
      ...estado,
      adicionarMeta,
      editarMeta,
      excluirMeta,
      alternarPausa: alternarPausaMeta,
      alternarTarefa,
      definirEtapasTarefa,
      registrarProgresso,
      desfazerUltimoRegistro,
      excluirRegistro,
      salvarRevisao,
      excluirRevisao,
      statusSincronizacao,
      ultimaSincronizacao,
      erroSincronizacao,
      conflitoSincronizacao,
      pendenciasNaoSincronizadas,
      sincronizarAgora,
      recarregarDaNuvem,
      sobrescreverNuvem,
    }),
    [
      estado,
      adicionarMeta,
      editarMeta,
      excluirMeta,
      alternarPausaMeta,
      alternarTarefa,
      definirEtapasTarefa,
      registrarProgresso,
      desfazerUltimoRegistro,
      excluirRegistro,
      salvarRevisao,
      excluirRevisao,
      statusSincronizacao,
      ultimaSincronizacao,
      erroSincronizacao,
      conflitoSincronizacao,
      pendenciasNaoSincronizadas,
      sincronizarAgora,
      recarregarDaNuvem,
      sobrescreverNuvem,
    ],
  )

  return <MetasContexto.Provider value={valor}>{children}</MetasContexto.Provider>
}
