import { deDataISO, diasEntre, somarDias, somarMeses, type DataISO } from '@/lib/datas'
import {
  formatarComUnidadeRegistro,
  formatarDataCurta,
  formatarMoedaRegistro,
  plural,
} from '@/lib/formatar'
import { diariaConcluidaNoDia } from '@/features/metas/logica/diaria'
import {
  estaPausadaEm,
  intervaloAnterior,
  intervaloDe,
  registrosNoIntervalo,
  somaValores,
  type Intervalo,
} from '@/features/metas/logica/periodos'
import { ORDEM_TIPOS } from '@/features/metas/tipos'
import type { Meta, Registro } from '@/features/metas/types'
import type { PeriodoRevisao } from '../types'

export interface ResumoMetaPeriodo {
  meta: Meta
  pausada: boolean
  fracao: number | null
  resumo: string
  detalhe: string
}

export interface ResumoPeriodo {
  intervalo: Intervalo
  rotulo: string
  subtitulo?: string
  totalRegistros: number
  diasComRegistro: number
  itens: ResumoMetaPeriodo[]
}

const limitar = (n: number) => Math.min(1, Math.max(0, n))

export function proximoIntervalo(intervalo: Intervalo, periodo: PeriodoRevisao): Intervalo {
  if (periodo === 'semana') return intervaloDe(somarDias(intervalo.inicio, 7), 'semana')
  return intervaloDe(somarMeses(intervalo.inicio, 1), 'mes')
}

export function formatarIntervaloRevisao(
  intervalo: Intervalo,
  periodo: PeriodoRevisao,
  hoje: DataISO,
): { rotulo: string; subtitulo?: string } {
  const atual = intervaloDe(hoje, periodo)
  const anterior = intervaloAnterior(atual, periodo)

  if (periodo === 'mes') {
    const mesAno = deDataISO(intervalo.inicio).toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    })
    const rotulo = mesAno.charAt(0).toUpperCase() + mesAno.slice(1)
    const subtitulo =
      intervalo.inicio === atual.inicio
        ? 'Este mês'
        : intervalo.inicio === anterior.inicio
          ? 'Mês passado'
          : undefined
    return { rotulo, subtitulo }
  }

  const mesmoMes = intervalo.inicio.slice(0, 7) === intervalo.fim.slice(0, 7)
  const diaInicio = deDataISO(intervalo.inicio).getDate()
  const rotulo = mesmoMes
    ? `${diaInicio} a ${formatarDataCurta(intervalo.fim)}`
    : `${formatarDataCurta(intervalo.inicio)} a ${formatarDataCurta(intervalo.fim)}`
  const subtitulo =
    intervalo.inicio === atual.inicio
      ? 'Esta semana'
      : intervalo.inicio === anterior.inicio
        ? 'Semana passada'
        : undefined
  return { rotulo, subtitulo }
}

function resumirMeta(
  meta: Meta,
  registrosDoPeriodo: Registro[],
  intervalo: Intervalo,
  periodo: PeriodoRevisao,
  hoje: DataISO,
): ResumoMetaPeriodo {
  const pausada = estaPausadaEm(meta, intervalo, hoje)

  switch (meta.tipo) {
    case 'quantitativa': {
      const medidos = registrosDoPeriodo
        .filter((r) => r.valor !== undefined)
        .sort((a, b) => a.data.localeCompare(b.data))
      const ultimo = medidos.at(-1)
      if (!ultimo || ultimo.valor === undefined) {
        return {
          meta,
          pausada,
          fracao: null,
          resumo: pausada ? 'Em pausa neste ciclo' : 'Sem medição neste ciclo',
          detalhe: `Alvo: ${formatarComUnidadeRegistro(meta.valorAlvo, meta.unidade)}`,
        }
      }
      const total = meta.valorAlvo - meta.valorInicial
      const fracao = total === 0 ? 1 : limitar((ultimo.valor - meta.valorInicial) / total)
      return {
        meta,
        pausada,
        fracao,
        resumo: `${formatarComUnidadeRegistro(ultimo.valor, meta.unidade)} de ${formatarComUnidadeRegistro(meta.valorAlvo, meta.unidade)}`,
        detalhe: plural(medidos.length, 'medição neste ciclo', 'medições neste ciclo'),
      }
    }

    case 'frequencia': {
      const sessoes = registrosDoPeriodo.length
      const minutos = registrosDoPeriodo.reduce((acc, r) => acc + (r.duracaoMinutos ?? 0), 0)
      const textoMinutos = minutos > 0 ? ` · ${minutos} min no total` : ''
      if (meta.periodo === periodo) {
        return {
          meta,
          pausada,
          fracao: limitar(sessoes / meta.vezes),
          resumo: `${sessoes} de ${meta.vezes} ${meta.vezes === 1 ? 'sessão' : 'sessões'}`,
          detalhe: pausada ? `Em pausa neste ciclo${textoMinutos}` : `Meta de ${meta.vezes}x${textoMinutos}`,
        }
      }
      return {
        meta,
        pausada,
        fracao: null,
        resumo: plural(sessoes, 'sessão registrada', 'sessões registradas'),
        detalhe: pausada ? `Em pausa neste ciclo${textoMinutos}` : `${meta.vezes}x por ${meta.periodo === 'semana' ? 'semana' : 'mês'}${textoMinutos}`,
      }
    }

    case 'financeira': {
      const gasto = somaValores(registrosDoPeriodo)
      if (meta.periodo === periodo) {
        const diferenca = meta.limite - gasto
        const detalhe =
          diferenca >= 0
            ? `${formatarMoedaRegistro(diferenca)} abaixo do limite`
            : `${formatarMoedaRegistro(-diferenca)} além do planejado`
        return {
          meta,
          pausada,
          fracao: limitar(gasto / meta.limite),
          resumo: `${formatarMoedaRegistro(gasto)} de ${formatarMoedaRegistro(meta.limite)}`,
          detalhe: pausada ? `Em pausa neste ciclo · ${detalhe}` : detalhe,
        }
      }
      return {
        meta,
        pausada,
        fracao: null,
        resumo:
          registrosDoPeriodo.length > 0
            ? `${formatarMoedaRegistro(gasto)} registrados`
            : 'Sem gastos registrados',
        detalhe: `${meta.categoria} · limite de ${formatarMoedaRegistro(meta.limite)} por ${meta.periodo === 'semana' ? 'semana' : 'mês'}`,
      }
    }

    case 'diaria': {
      const inicioEfetivo = meta.criadaEm > intervalo.inicio ? meta.criadaEm : intervalo.inicio
      const fimEfetivo = intervalo.fim > hoje ? hoje : intervalo.fim
      const totalDias = fimEfetivo >= inicioEfetivo ? diasEntre(inicioEfetivo, fimEfetivo) + 1 : 0
      let diasAtivos = 0
      let diasConcluidos = 0
      for (let i = 0; i < totalDias; i++) {
        const dia = somarDias(inicioEfetivo, i)
        if (estaPausadaEm(meta, { inicio: dia, fim: dia }, hoje)) continue
        diasAtivos++
        const doDia = registrosDoPeriodo.filter((r) => r.data === dia)
        if (diariaConcluidaNoDia(meta, doDia)) diasConcluidos++
      }
      if (diasAtivos === 0) {
        return {
          meta,
          pausada,
          fracao: null,
          resumo: pausada ? 'Em pausa neste ciclo' : 'Sem dias ativos neste ciclo',
          detalhe: meta.divisao ? `${meta.divisao.total} ${meta.divisao.unidade} por dia` : 'Tarefa diária',
        }
      }
      return {
        meta,
        pausada,
        fracao: limitar(diasConcluidos / diasAtivos),
        resumo: `${diasConcluidos} de ${diasAtivos} ${diasAtivos === 1 ? 'dia concluído' : 'dias concluídos'}`,
        detalhe: pausada
          ? 'Teve dias em pausa neste ciclo'
          : meta.divisao
            ? `${meta.divisao.total} ${meta.divisao.unidade} por dia`
            : 'Tarefa diária',
      }
    }
  }
}

export function calcularResumoPeriodo(
  metas: Meta[],
  registros: Registro[],
  intervalo: Intervalo,
  periodo: PeriodoRevisao,
  hoje: DataISO,
): ResumoPeriodo {
  const metasDoPeriodo = metas
    .filter((m) => m.criadaEm <= intervalo.fim)
    .sort((a, b) => ORDEM_TIPOS.indexOf(a.tipo) - ORDEM_TIPOS.indexOf(b.tipo))

  const registrosNoPeriodo = registrosNoIntervalo(registros, intervalo)
  const diasUnicos = new Set(registrosNoPeriodo.map((r) => r.data))
  const { rotulo, subtitulo } = formatarIntervaloRevisao(intervalo, periodo, hoje)

  const itens = metasDoPeriodo.map((meta) =>
    resumirMeta(
      meta,
      registrosNoPeriodo.filter((r) => r.metaId === meta.id),
      intervalo,
      periodo,
      hoje,
    ),
  )

  return {
    intervalo,
    rotulo,
    subtitulo,
    totalRegistros: registrosNoPeriodo.length,
    diasComRegistro: diasUnicos.size,
    itens,
  }
}
