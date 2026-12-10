/** Data local no formato YYYY-MM-DD (sem fuso horário). */
export type DataISO = string

const pad = (n: number) => String(n).padStart(2, '0')

export function paraDataISO(data: Date): DataISO {
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`
}

export function deDataISO(data: DataISO): Date {
  const [ano, mes, dia] = data.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

export function hojeISO(agora = new Date()): DataISO {
  return paraDataISO(agora)
}

export function somarDias(data: DataISO, dias: number): DataISO {
  const d = deDataISO(data)
  d.setDate(d.getDate() + dias)
  return paraDataISO(d)
}

export function somarMeses(data: DataISO, meses: number): DataISO {
  const d = deDataISO(data)
  return paraDataISO(new Date(d.getFullYear(), d.getMonth() + meses, 1))
}

/** Semanas começam na segunda-feira. */
export function inicioDaSemana(data: DataISO): DataISO {
  const d = deDataISO(data)
  const diaDaSemana = (d.getDay() + 6) % 7
  return somarDias(data, -diaDaSemana)
}

export function inicioDoMes(data: DataISO): DataISO {
  return `${data.slice(0, 7)}-01`
}

export function diasEntre(de: DataISO, ate: DataISO): number {
  return Math.round((deDataISO(ate).getTime() - deDataISO(de).getTime()) / 86_400_000)
}

export function msAteProximaMeiaNoite(agora = new Date()): number {
  const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1)
  return amanha.getTime() - agora.getTime()
}

export function estaEntre(data: DataISO, inicio: DataISO, fim: DataISO): boolean {
  return data >= inicio && data <= fim
}
