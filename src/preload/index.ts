import { contextBridge, ipcRenderer } from 'electron'
import { operationNames, type OperationResults, type StudioBridge } from '../shared/operations'

// Stays in the preload world. The page must not see it when contextIsolation is on.
Object.assign(globalThis, { __carouselPreloadIsolated: true })

const bridge = Object.fromEntries(
  operationNames.map((name) => [
    name,
    (...args: any[]) => ipcRenderer.invoke(name, ...args) as Promise<OperationResults[typeof name]>,
  ]),
) as unknown as StudioBridge

contextBridge.exposeInMainWorld('studio', bridge)
