import { join } from 'node:path'
import { renameSync, writeFileSync } from 'node:fs'
import { app, BrowserWindow, ipcMain, session, protocol, net, type WebContents } from 'electron'
import { contentSecurityPolicy } from '../shared/csp'
import { appId, productName } from '../shared/identity'
import { t } from '../shared/i18n'
import { resolveStudioPath } from './protocol-helper'
import { getDb, closeDb } from './db'
import { probeExistingProfile, readMeFromArgs, readOutputFolderFromArgs } from './first-launch'
import { logError } from './logger'
import { readSettingsFromArgs } from './settings'
import {
  deleteCredentialFromArgs,
  readCredentialFromArgs,
  setCredentialFromArgs,
} from './credentials'
import { updateModelSettingsFromArgs } from './model-settings'
import {
  createRecordFromArgs,
  createUploadFromArgs,
  listRecordsFromArgs,
  listRevisionsFromArgs,
  updateRecordFromArgs,
} from './catalog'
import { listJobsFromArgs, readJobFromArgs, setJobProgressListener } from './jobs'
import { publishVal11Probe } from './val11-probe'
import {
  operationNames,
  type OperationName,
  type OperationResults,
  type LogRendererErrorParams,
} from '../shared/operations'

protocol.registerSchemesAsPrivileged([
  { scheme: 'studio', privileges: { secure: true, standard: true, supportFetchAPI: true } },
])

app.setName(productName)
app.setAppUserModelId(appId)

const userDataOverride = process.env.CAROUSEL_STUDIO_USER_DATA
if (userDataOverride) {
  app.setPath('userData', userDataOverride)
}

let reportingProcessFailure = false

function reportProcessFailure(error: unknown): void {
  if (reportingProcessFailure) return
  reportingProcessFailure = true
  try {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
          ? error
          : 'Unhandled main process error'
    const detail =
      error instanceof Error ? { name: error.name, stack: error.stack } : { reason: error }
    logError({
      phase: 'startup',
      component: 'main',
      message,
      detail,
    })
  } finally {
    reportingProcessFailure = false
  }
}

function installProcessFailureLogging(): void {
  process.on('uncaughtException', (error) => {
    reportProcessFailure(error)
  })
  process.on('unhandledRejection', (reason) => {
    reportProcessFailure(reason)
  })
}

function watchRendererProcess(contents: WebContents): void {
  contents.on('render-process-gone', (_event, details) => {
    if (details.reason === 'clean-exit') return
    logError({
      phase: 'renderer',
      component: 'renderer',
      message: `Renderer process gone: ${details.reason}`,
      detail: { reason: details.reason, exitCode: details.exitCode },
    })
  })
  contents.on('preload-error', (_event, preloadPath, error) => {
    logError({
      phase: 'renderer',
      component: 'preload',
      message: error.message,
      detail: { preloadPath, stack: error.stack },
    })
  })
}

installProcessFailureLogging()

function handleOperation(
  name: OperationName,
  args: any[],
): Promise<OperationResults[OperationName]> | OperationResults[OperationName] {
  switch (name) {
    case 'me':
      return readMeFromArgs(args)
    case 'outputFolder':
      return readOutputFolderFromArgs(args)
    case 'logRendererError': {
      const params = args[0] as LogRendererErrorParams
      logError({
        phase: 'renderer',
        component: params.component || 'renderer',
        message: params.message,
        detail: params.detail,
      })
      return { success: true }
    }
    case 'settings':
      return readSettingsFromArgs(args)
    case 'setCredential':
      return setCredentialFromArgs(args)
    case 'credential':
      return readCredentialFromArgs(args)
    case 'deleteCredential':
      return deleteCredentialFromArgs(args)
    case 'updateModelSettings':
      return updateModelSettingsFromArgs(args)
    case 'createUpload':
      return createUploadFromArgs(args)
    case 'createRecord':
      return createRecordFromArgs(args)
    case 'updateRecord':
      return updateRecordFromArgs(args)
    case 'records':
      return listRecordsFromArgs(args)
    case 'revisions':
      return listRevisionsFromArgs(args)
    case 'jobs':
      return listJobsFromArgs(args)
    case 'job':
      return readJobFromArgs(args)
    default: {
      const unexpected: never = name
      throw new Error(`Unexpected operation ${unexpected}`)
    }
  }
}

function registerOperations(): void {
  for (const name of operationNames) {
    ipcMain.handle(name, (_event, ...args) => handleOperation(name, args))
  }
}

function devServerUrl(): URL | null {
  const raw = process.env.ELECTRON_RENDERER_URL
  if (!raw) return null
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  const loopback =
    url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '::1'
  if ((url.protocol === 'http:' || url.protocol === 'https:') && loopback) return url
  return null
}

function isAllowedNavigation(target: string, devServer: URL | null): boolean {
  if (devServer) {
    try {
      return new URL(target).origin === devServer.origin
    } catch {
      return false
    }
  }
  return target.startsWith('file://')
}

function hardenContents(contents: WebContents, devServer: URL | null): void {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }))
  contents.on('will-navigate', (event, url) => {
    if (!isAllowedNavigation(url, devServer)) event.preventDefault()
  })
  contents.on('will-redirect', (event, url) => {
    if (!isAllowedNavigation(url, devServer)) event.preventDefault()
  })
  contents.on('will-attach-webview', (event) => {
    event.preventDefault()
  })
}

function installContentSecurityPolicy(): void {
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [contentSecurityPolicy],
      },
    })
  })
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => {
    callback(false)
  })
}

function createWindow(devServer: URL | null): BrowserWindow {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    show: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      nodeIntegrationInWorker: false,
      nodeIntegrationInSubFrames: false,
    },
  })

  hardenContents(win.webContents, devServer)

  if (devServer) {
    void win.loadURL(devServer.href)
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  const readyFile = process.env.CAROUSEL_STUDIO_READY_FILE
  if (readyFile) {
    win.webContents.once('did-finish-load', () => {
      void publishReady(win, readyFile)
    })
  }

  const val11File = process.env.CAROUSEL_STUDIO_VAL11_FILE
  if (val11File) {
    win.webContents.once('did-finish-load', () => {
      void publishVal11Probe(win, val11File)
    })
  }

  return win
}

async function publishReady(win: BrowserWindow, readyFile: string): Promise<void> {
  try {
    const deadline = Date.now() + 10_000
    let shown: { title: string; body: string } = { title: '', body: '' }
    while (Date.now() < deadline) {
      shown = await win.webContents.executeJavaScript(
        `({ title: document.title, body: (document.body.innerText || '').trim() })`,
      )
      if (shown.title.length > 0 && shown.body.length > 0) break
      await new Promise((resolve) => setTimeout(resolve, 50))
    }

    const bridge = (await win.webContents.executeJavaScript(
      `(async () => {
        const me = await window.studio.me()
        const outputFolder = await window.studio.outputFolder()
        const settings = await window.studio.settings()
        return {
          me,
          outputFolder,
          settings,
          bridgeKeys: Object.keys(window.studio),
          hasIpcRenderer: Object.prototype.hasOwnProperty.call(window, 'ipcRenderer'),
          hasRequire: typeof require !== 'undefined',
          hasProcess: typeof process !== 'undefined',
          preloadGlobalLeaked: Object.prototype.hasOwnProperty.call(window, '__carouselPreloadIsolated'),
        }
      })()`,
    )) as {
      me: OperationResults['me']
      outputFolder: OperationResults['outputFolder']
      settings: OperationResults['settings']
      bridgeKeys: string[]
      hasIpcRenderer: boolean
      hasRequire: boolean
      hasProcess: boolean
      preloadGlobalLeaked: boolean
    }

    const rendererPid = win.webContents.getOSProcessId()
    const rendererMetric = app.getAppMetrics().find((metric) => metric.pid === rendererPid)

    writeReadyFile(readyFile, {
      url: win.webContents.getURL(),
      title: shown.title,
      body: shown.body,
      windowTitle: win.getTitle(),
      me: bridge.me,
      outputFolder: bridge.outputFolder,
      settings: bridge.settings,
      bridgeKeys: bridge.bridgeKeys,
      hasIpcRenderer: bridge.hasIpcRenderer,
      hasRequire: bridge.hasRequire,
      hasProcess: bridge.hasProcess,
      preloadGlobalLeaked: bridge.preloadGlobalLeaked,
      preferences: {
        contextIsolation: bridge.preloadGlobalLeaked === false,
        nodeIntegration: bridge.hasRequire,
        sandbox: rendererMetric?.sandboxed === true,
      },
    })
  } catch (error) {
    writeReadyFile(readyFile, {
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

function writeReadyFile(readyFile: string, payload: unknown): void {
  const temporary = `${readyFile}.tmp`
  writeFileSync(temporary, JSON.stringify(payload))
  renameSync(temporary, readyFile)
}

app.whenReady().then(() => {
  const devServer = devServerUrl()

  protocol.handle('studio', (request) => {
    const url = new URL(request.url)
    const relativePath = decodeURIComponent(url.pathname)
    const userDataPath = app.getPath('userData')

    const absolutePath = resolveStudioPath(userDataPath, relativePath)

    if (!absolutePath) {
      console.error(`[studio://] Traversal attempt blocked: ${relativePath}`)
      return new Response(t('errors.traversal_denied'), { status: 403 })
    }

    return net.fetch('file://' + absolutePath)
  })

  getDb() // Initialize and migrate database
  probeExistingProfile()
  setJobProgressListener((event) => {
    for (const win of BrowserWindow.getAllWindows()) {
      win.webContents.send('job-progress', event)
    }
  })
  registerOperations()
  installContentSecurityPolicy()
  app.on('web-contents-created', (_event, contents) => {
    hardenContents(contents, devServer)
    watchRendererProcess(contents)
  })
  createWindow(devServer)
})

app.on('window-all-closed', () => {
  closeDb()
  app.quit()
})

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    closeDb()
    app.quit()
  })
}
