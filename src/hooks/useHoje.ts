import { useEffect, useState } from 'react'
import { hojeISO, msAteProximaMeiaNoite, type DataISO } from '@/lib/datas'

/**
 * Data local de hoje, atualizada à meia-noite e quando o app volta ao primeiro plano.
 * Como o estado das tarefas diárias é derivado dos registros de hoje, a virada
 * do dia zera as tarefas automaticamente, sem acumular pendências.
 */
export function useHoje(): DataISO {
  const [hoje, setHoje] = useState(hojeISO)

  useEffect(() => {
    const atualizar = () => setHoje(hojeISO())
    const timer = window.setTimeout(atualizar, msAteProximaMeiaNoite() + 1000)
    const aoVoltar = () => document.visibilityState === 'visible' && atualizar()

    document.addEventListener('visibilitychange', aoVoltar)
    window.addEventListener('focus', atualizar)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', aoVoltar)
      window.removeEventListener('focus', atualizar)
    }
  }, [hoje])

  return hoje
}
