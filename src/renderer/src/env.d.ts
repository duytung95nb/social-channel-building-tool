import type { StudioBridge } from '../../shared/operations'

declare global {
  interface Window {
    studio: StudioBridge
  }
}

export {}
