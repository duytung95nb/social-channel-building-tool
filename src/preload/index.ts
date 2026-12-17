import { contextBridge, ipcRenderer } from 'electron'
import { operationNames, type OperationResults, type StudioBridge } from '../shared/operations'

// Stays in the preload world. The page must not see it when contextIsolation is on.
Object.assign(globalThis, { __carouselPreloadIsolated: true })

const bridge = Object.fromEntries(
  operationNames.map((name) => [
    name,
    () => ipcRenderer.invoke(name) as Promise<OperationResults[typeof name]>,
  ]),
) as StudioBridge

contextBridge.exposeInMainWorld('studio', bridge)
