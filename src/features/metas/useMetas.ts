import { useContext } from 'react'
import { MetasContexto, type ValorMetasContexto } from './contexto'

export function useMetas(): ValorMetasContexto {
  const contexto = useContext(MetasContexto)
  if (!contexto) throw new Error('useMetas precisa estar dentro de <MetasProvider>.')
  return contexto
}
