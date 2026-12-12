import { deDataISO, type DataISO } from './datas'

const LOCALE = 'pt-BR'

const moeda = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

const moedaComCentavos = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const numero = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 })
const numeroRegistro = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 4 })

export function formatarMoeda(valor: number): string {
  return moeda.format(valor)
}

export function formatarMoedaRegistro(valor: number): string {
  return Number.isInteger(valor) ? moeda.format(valor) : moedaComCentavos.format(valor)
}

export function formatarNumero(valor: number): string {
  return numero.format(valor)
}

export function formatarNumeroInput(valor: number): string {
  return String(valor).replace('.', ',')
}

export function formatarComUnidade(valor: number, unidade: string): string {
  if (unidade.trim().toUpperCase() === 'R$') return formatarMoeda(valor)
  return `${formatarNumero(valor)} ${unidade}`.trim()
}

export function formatarComUnidadeRegistro(valor: number, unidade: string): string {
  if (unidade.trim().toUpperCase() === 'R$') return formatarMoedaRegistro(valor)
  return `${numeroRegistro.format(valor)} ${unidade}`.trim()
}

export function formatarDataCurta(data: DataISO): string {
  return deDataISO(data).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })
}

export function formatarDataLonga(data: DataISO): string {
  return deDataISO(data).toLocaleDateString(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function plural(n: number, singular: string, pluralForma: string): string {
  return `${formatarNumero(n)} ${n === 1 ? singular : pluralForma}`
}

/** Aceita "1.250,50", "1.250", "1250,5" e "1250.5". */
export function lerNumero(texto: string): number | undefined {
  const limpo = texto.trim().replace(/\s/g, '')
  if (!limpo) return undefined
  const normalizado = limpo.includes(',')
    ? limpo.replace(/\./g, '').replace(',', '.')
    : /^-?\d{1,3}(\.\d{3})+$/.test(limpo)
      ? limpo.replace(/\./g, '')
      : limpo
  const n = Number(normalizado)
  return Number.isFinite(n) ? n : undefined
}
