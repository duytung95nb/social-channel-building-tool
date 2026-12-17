import './report-renderer-error'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { reportRendererFailure } from './report-renderer-error'

async function mount(): Promise<void> {
  const root = document.getElementById('root')
  if (!root) {
    const error = new Error('Missing #root')
    await reportRendererFailure(error)
    throw error
  }

  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void mount()
