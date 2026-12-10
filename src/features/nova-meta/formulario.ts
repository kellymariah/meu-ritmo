import type { DataISO } from '@/lib/datas'
import type { NovaMeta, Periodo, TipoMeta } from '@/features/metas/types'

export interface CamposFormulario {
  titulo: string
  unidade: string
  valorInicial: string
  valorAlvo: string
  prazo: string
  vezes: string
  periodoFrequencia: Periodo
  duracaoMinutos: string
  categoria: string
  limite: string
  periodoFinanceiro: Periodo
}

export type Erros = Partial<Record<keyof CamposFormulario, string>>

export const CAMPOS_INICIAIS: CamposFormulario = {
  titulo: '',
  unidade: 'R$',
  valorInicial: '0',
  valorAlvo: '',
  prazo: '',
  vezes: '3',
  periodoFrequencia: 'semana',
  duracaoMinutos: '',
  categoria: '',
  limite: '',
  periodoFinanceiro: 'mes',
}

/** Aceita "1.250,50", "1250,5" e "1250.5". */
export function lerNumero(texto: string): number | undefined {
  const limpo = texto.trim().replace(/\s/g, '')
  if (!limpo) return undefined
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo
  const n = Number(normalizado)
  return Number.isFinite(n) ? n : undefined
}

export function validar(tipo: TipoMeta, c: CamposFormulario, hoje: DataISO): Erros {
  const erros: Erros = {}
  if (!c.titulo.trim()) erros.titulo = 'Dê um nome para a meta.'

  if (tipo === 'quantitativa') {
    const inicial = lerNumero(c.valorInicial)
    const alvo = lerNumero(c.valorAlvo)
    if (!c.unidade.trim()) erros.unidade = 'Informe a unidade, como R$, kg ou km.'
    if (inicial === undefined) erros.valorInicial = 'Informe um número.'
    if (alvo === undefined) erros.valorAlvo = 'Informe um número.'
    else if (inicial !== undefined && alvo === inicial) erros.valorAlvo = 'O alvo precisa ser diferente do valor atual.'
    if (!c.prazo) erros.prazo = 'Escolha uma data.'
    else if (c.prazo <= hoje) erros.prazo = 'Escolha uma data a partir de amanhã.'
  }

  if (tipo === 'frequencia') {
    const vezes = lerNumero(c.vezes)
    if (vezes === undefined || !Number.isInteger(vezes) || vezes < 1 || vezes > 31)
      erros.vezes = 'Use um número inteiro entre 1 e 31.'
    const duracao = lerNumero(c.duracaoMinutos)
    if (c.duracaoMinutos.trim() && (duracao === undefined || duracao <= 0))
      erros.duracaoMinutos = 'Use um número de minutos maior que zero, ou deixe em branco.'
  }

  if (tipo === 'financeira') {
    const limite = lerNumero(c.limite)
    if (!c.categoria.trim()) erros.categoria = 'Informe uma categoria.'
    if (limite === undefined || limite <= 0) erros.limite = 'Informe um valor maior que zero.'
  }

  return erros
}

/** Converte os campos já validados em uma nova meta. */
export function montarMeta(tipo: TipoMeta, c: CamposFormulario): NovaMeta {
  const titulo = c.titulo.trim()
  switch (tipo) {
    case 'quantitativa':
      return {
        tipo,
        titulo,
        unidade: c.unidade.trim(),
        valorInicial: lerNumero(c.valorInicial) ?? 0,
        valorAlvo: lerNumero(c.valorAlvo) ?? 0,
        prazo: c.prazo,
      }
    case 'frequencia':
      return {
        tipo,
        titulo,
        vezes: lerNumero(c.vezes) ?? 1,
        periodo: c.periodoFrequencia,
        duracaoMinutos: lerNumero(c.duracaoMinutos),
      }
    case 'financeira':
      return {
        tipo,
        titulo,
        categoria: c.categoria.trim(),
        limite: lerNumero(c.limite) ?? 0,
        periodo: c.periodoFinanceiro,
      }
    case 'diaria':
      return { tipo, titulo }
  }
}
