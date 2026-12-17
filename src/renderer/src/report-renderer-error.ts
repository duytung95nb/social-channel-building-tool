const seen = new WeakSet<object>()
let installed = false

export async function reportRendererFailure(error: unknown, component = 'renderer'): Promise<void> {
  if (typeof error === 'object' && error !== null) {
    if (seen.has(error)) return
    seen.add(error)
  }

  const message = error instanceof Error ? error.message : String(error ?? 'Unknown renderer error')
  const detail = error instanceof Error ? { name: error.name, stack: error.stack } : undefined
  const report = window.studio?.logRendererError
  if (!report || !message) return

  try {
    await report({ message, detail, component })
  } catch {
    // Logging must not take down the page.
  }
}

export function installRendererErrorForwarding(): void {
  if (installed) return
  installed = true

  window.addEventListener('error', (event) => {
    if (!(event instanceof ErrorEvent) || event.target !== window) return
    void reportRendererFailure(event.error ?? event.message)
  })

  window.addEventListener('unhandledrejection', (event) => {
    void reportRendererFailure(event.reason)
  })
}

installRendererErrorForwarding()
