import { diasEntre, somarDias, type DataISO } from '@/lib/datas'
import {
  formatarComUnidade,
  formatarDataCurta,
  formatarMoeda,
  plural,
} from '@/lib/formatar'
import { NOME_PERIODO } from '../tipos'
import type { Meta, Registro } from '../types'
import { etapasFeitasNoDia } from './diaria'
import { intervaloDe, registrosNoIntervalo, somaValores } from './periodos'

export interface Progresso {
  /** Entre 0 e 1. */
  fracao: number
  /** Texto principal, ex.: "R$ 1.250 de R$ 3.000". */
  resumo: string
  /** Metadado curto, ex.: "até 30 de jun. · 120 dias". */
  detalhe: string
}

const limitar = (n: number) => Math.min(1, Math.max(0, n))

export function calcularProgresso(meta: Meta, registros: Registro[], hoje: DataISO): Progresso {
  const daMeta = registros.filter((r) => r.metaId === meta.id)

  switch (meta.tipo) {
    case 'quantitativa': {
      const ultimo = [...daMeta]
        .filter((r) => r.valor !== undefined)
        .sort((a, b) => a.data.localeCompare(b.data))
        .at(-1)
      const atual = ultimo?.valor ?? meta.valorInicial
      const total = meta.valorAlvo - meta.valorInicial
      const fracao = total === 0 ? 1 : limitar((atual - meta.valorInicial) / total)
      const dias = diasEntre(hoje, meta.prazo)
      const restante = dias > 0 ? ` · ${plural(dias, 'dia', 'dias')}` : ''
      return {
        fracao,
        resumo: `${formatarComUnidade(atual, meta.unidade)} de ${formatarComUnidade(meta.valorAlvo, meta.unidade)}`,
        detalhe: `até ${formatarDataCurta(meta.prazo)}${restante}`,
      }
    }

    case 'frequencia': {
      const feitas = registrosNoIntervalo(daMeta, intervaloDe(hoje, meta.periodo)).length
      const periodo = meta.periodo === 'semana' ? 'nesta semana' : 'neste mês'
      const duracao = meta.duracaoMinutos ? ` · ${meta.duracaoMinutos} min cada` : ''
      return {
        fracao: limitar(feitas / meta.vezes),
        resumo: `${feitas} de ${meta.vezes} ${periodo}`,
        detalhe: `${meta.vezes}x por ${NOME_PERIODO[meta.periodo]}${duracao}`,
      }
    }

    case 'financeira': {
      const intervalo = intervaloDe(hoje, meta.periodo)
      const gasto = somaValores(registrosNoIntervalo(daMeta, intervalo))
      const diferenca = meta.limite - gasto
      const novoCiclo = formatarDataCurta(somarDias(intervalo.fim, 1))
      return {
        fracao: limitar(gasto / meta.limite),
        resumo: `${formatarMoeda(gasto)} de ${formatarMoeda(meta.limite)}`,
        detalhe:
          diferenca >= 0
            ? `${formatarMoeda(diferenca)} disponíveis · novo ciclo em ${novoCiclo}`
            : `${formatarMoeda(-diferenca)} além do planejado · novo ciclo em ${novoCiclo}`,
      }
    }

    case 'diaria': {
      const doDia = daMeta.filter((r) => r.data === hoje)
      if (meta.divisao) {
        const feitas = etapasFeitasNoDia(meta, doDia)
        const { total, unidade } = meta.divisao
        return {
          fracao: limitar(feitas / total),
          resumo:
            feitas >= total
              ? `Feita hoje (${total} de ${total} ${unidade})`
              : `${feitas} de ${total} ${unidade} hoje`,
          detalhe: 'zera à meia-noite',
        }
      }
      const feita = doDia.length > 0
      return {
        fracao: feita ? 1 : 0,
        resumo: feita ? 'Feita hoje' : 'Para hoje',
        detalhe: 'zera à meia-noite',
      }
    }
  }
}
