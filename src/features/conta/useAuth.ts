import { useContext } from 'react'
import { AuthContexto } from './contexto'

export function useAuth() {
  const ctx = useContext(AuthContexto)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
