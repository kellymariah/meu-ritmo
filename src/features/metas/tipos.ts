import { CalendarCheck, Repeat, Target, Wallet, type LucideIcon } from 'lucide-react'
import type { TipoMeta } from './types'

export interface ConfigTipo {
  nome: string
  descricao: string
  exemplo: string
  Icone: LucideIcon
  /** Classes Tailwind estáticas para cor do tipo. */
  classes: {
    texto: string
    fundoSuave: string
    barra: string
    borda: string
  }
}

export const TIPOS_META: Record<TipoMeta, ConfigTipo> = {
  quantitativa: {
    nome: 'Quantitativa',
    descricao: 'Um número para alcançar até uma data.',
    exemplo: 'Guardar R$ 3.000 até junho',
    Icone: Target,
    classes: {
      texto: 'text-quantitativa',
      fundoSuave: 'bg-quantitativa-suave',
      barra: 'bg-quantitativa',
      borda: 'border-quantitativa',
    },
  },
  frequencia: {
    nome: 'Frequência',
    descricao: 'Algo que você quer fazer algumas vezes por período.',
    exemplo: 'Treinar 3x por semana, 30 min',
    Icone: Repeat,
    classes: {
      texto: 'text-frequencia',
      fundoSuave: 'bg-frequencia-suave',
      barra: 'bg-frequencia',
      borda: 'border-frequencia',
    },
  },
  financeira: {
    nome: 'Financeira',
    descricao: 'Um limite de gasto para uma categoria.',
    exemplo: 'Até R$ 600 por mês com delivery',
    Icone: Wallet,
    classes: {
      texto: 'text-financeira',
      fundoSuave: 'bg-financeira-suave',
      barra: 'bg-financeira',
      borda: 'border-financeira',
    },
  },
  diaria: {
    nome: 'Tarefa diária',
    descricao: 'Um pequeno hábito do dia. Zera à meia-noite.',
    exemplo: 'Arrumar a cama, ler 10 páginas',
    Icone: CalendarCheck,
    classes: {
      texto: 'text-diaria',
      fundoSuave: 'bg-diaria-suave',
      barra: 'bg-diaria',
      borda: 'border-diaria',
    },
  },
}

export const ORDEM_TIPOS: TipoMeta[] = ['quantitativa', 'frequencia', 'financeira', 'diaria']

export const NOME_PERIODO = { semana: 'semana', mes: 'mês' } as const
