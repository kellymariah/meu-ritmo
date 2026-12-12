import { hojeISO, inicioDaSemana, inicioDoMes, somarDias, somarMeses, type DataISO } from '@/lib/datas'
import type { Meta, Registro } from './types'

/**
 * Dados fictícios em memória, gerados em relação à data atual para que
 * sequências e progresso pareçam reais em qualquer dia.
 */
export function criarDadosFicticios(hoje: DataISO = hojeISO()): { metas: Meta[]; registros: Registro[] } {
  const registros: Registro[] = []
  let contador = 0
  const registrar = (metaId: string, data: DataISO, extra: Partial<Registro> = {}) => {
    if (data > hoje) return
    registros.push({ id: `r${++contador}`, metaId, data, ...extra })
  }

  const semanaAtual = inicioDaSemana(hoje)
  const mesAtual = inicioDoMes(hoje)

  const metas: Meta[] = [
    {
      id: 'reserva',
      tipo: 'quantitativa',
      titulo: 'Reserva de emergência',
      status: 'ativa',
      criadaEm: somarDias(semanaAtual, -7 * 8),
      pausas: [],
      unidade: 'R$',
      valorInicial: 0,
      valorAlvo: 3000,
      prazo: somarDias(hoje, 180),
    },
    {
      id: 'treino',
      tipo: 'frequencia',
      titulo: 'Treinar',
      status: 'ativa',
      criadaEm: somarDias(semanaAtual, -7 * 6),
      pausas: [],
      vezes: 3,
      periodo: 'semana',
      duracaoMinutos: 30,
    },
    {
      id: 'passeio',
      tipo: 'frequencia',
      titulo: 'Sair de casa para passear',
      status: 'pausada',
      criadaEm: somarDias(semanaAtual, -7 * 5),
      pausas: [{ inicio: somarDias(hoje, -4) }],
      vezes: 1,
      periodo: 'semana',
    },
    {
      id: 'delivery',
      tipo: 'financeira',
      titulo: 'Delivery e lanches',
      status: 'ativa',
      criadaEm: somarMeses(mesAtual, -3),
      pausas: [],
      categoria: 'Alimentação',
      limite: 600,
      periodo: 'mes',
    },
    {
      id: 'cama',
      tipo: 'diaria',
      titulo: 'Arrumar a cama',
      status: 'ativa',
      criadaEm: somarDias(hoje, -40),
      pausas: [],
    },
    {
      id: 'agua',
      tipo: 'diaria',
      titulo: 'Beber 2 litros de água',
      status: 'ativa',
      criadaEm: somarDias(hoje, -30),
      pausas: [],
      divisao: { total: 8, unidade: 'copos' },
    },
    {
      id: 'leitura',
      tipo: 'diaria',
      titulo: 'Ler 10 páginas',
      status: 'ativa',
      criadaEm: somarDias(hoje, -20),
      pausas: [],
    },
  ]

  // Reserva: um aporte por semana nas últimas 6 semanas.
  ;[300, 550, 800, 950, 1100, 1250].forEach((valor, i) => {
    registrar('reserva', somarDias(semanaAtual, -7 * (5 - i) + 1), { valor })
  })

  // Treino: 1 sessão há 4 semanas, 3 por semana nas 3 seguintes e o que já passou desta semana.
  registrar('treino', somarDias(semanaAtual, -7 * 4 + 2), { duracaoMinutos: 30 })
  for (let semana = 3; semana >= 0; semana--) {
    for (const dia of [0, 2, 4]) {
      if (semana === 0 && dia === 4) continue
      registrar('treino', somarDias(semanaAtual, -7 * semana + dia), { duracaoMinutos: 30 })
    }
  }

  // Passeio: semanas cumpridas antes da pausa.
  for (let semana = 4; semana >= 1; semana--) registrar('passeio', somarDias(semanaAtual, -7 * semana + 5))

  // Delivery: gastos dos meses anteriores dentro do limite e alguns gastos no mês atual.
  for (let mes = 3; mes >= 1; mes--) {
    const inicio = somarMeses(mesAtual, -mes)
    ;[95, 140, 82, 120].forEach((valor, i) => registrar('delivery', somarDias(inicio, 3 + i * 7), { valor }))
  }
  ;[64, 92, 48, 110].forEach((valor, i) => registrar('delivery', somarDias(mesAtual, i * 5), { valor }))

  // Arrumar a cama: 12 dias seguidos até ontem (hoje ainda em aberto).
  for (let d = 12; d >= 1; d--) registrar('cama', somarDias(hoje, -d))

  // Água: houve uma sequência que terminou há alguns dias, para mostrar o recomeço.
  for (let d = 9; d >= 3; d--) registrar('agua', somarDias(hoje, -d), { valor: 8 })

  // Leitura: 5 dias seguidos, incluindo hoje.
  for (let d = 4; d >= 0; d--) registrar('leitura', somarDias(hoje, -d))

  return { metas, registros }
}
