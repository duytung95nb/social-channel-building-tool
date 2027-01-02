import { contextBridge, ipcRenderer } from 'electron'
import { isJobProgressEvent } from '../shared/job-progress'
import { operationNames, type OperationResults, type StudioBridge } from '../shared/operations'

// Stays in the preload world. The page must not see it when contextIsolation is on.
Object.assign(globalThis, { __carouselPreloadIsolated: true })

const operations = Object.fromEntries(
  operationNames.map((name) => [
    name,
    (...args: any[]) => ipcRenderer.invoke(name, ...args) as Promise<OperationResults[typeof name]>,
  ]),
)

const bridge = {
  ...operations,
  onJobProgress: (listener: (event: { jobId: string; state: string; updatedAt: string }) => void) => {
    const handler = (_event: unknown, payload: unknown) => {
      if (isJobProgressEvent(payload)) listener(payload)
    }
    ipcRenderer.on('job-progress', handler)
    return () => {
      ipcRenderer.removeListener('job-progress', handler)
    }
  },
} as unknown as StudioBridge

contextBridge.exposeInMainWorld('studio', bridge)
