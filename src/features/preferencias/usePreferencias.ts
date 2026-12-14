import { useContext } from 'react'
import { ContextoPreferencias } from './contexto'

export function usePreferencias() {
  const contexto = useContext(ContextoPreferencias)
  if (!contexto) {
    throw new Error('usePreferencias deve ser usado dentro de PreferenciasProvider.')
  }
  return contexto
}
