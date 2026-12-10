/** Registra o service worker apenas no build de produção, para não interferir no HMR do Vite. */
export function registrarServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((erro: unknown) => {
      console.error('Não foi possível registrar o service worker.', erro)
    })
  })
}
