import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contentSecurityPolicy } from '../src/shared/csp'
import { appId, productName } from '../src/shared/identity'
import { operationNames } from '../src/shared/operations'

const root = join(import.meta.dirname, '..')

function read(relativePath: string): string {
  return readFileSync(join(root, relativePath), 'utf8')
}

function sourceFiles(directory: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) {
      files.push(...sourceFiles(path))
    } else {
      files.push(path)
    }
  }
  return files
}

describe('frozen identity and preload allow-list', () => {
  it('keeps the SD-28 strings in one module', () => {
    expect(appId).toBe('app.carouselstudio.desktop')
    expect(productName).toBe('Carousel Studio')
  })

  it('lists me, outputFolder, logRendererError, settings, credential, and model-settings operations', () => {
    expect([...operationNames]).toEqual([
      'me',
      'outputFolder',
      'logRendererError',
      'settings',
      'setCredential',
      'credential',
      'deleteCredential',
      'updateModelSettings',
      'createUpload',
      'createRecord',
      'updateRecord',
      'records',
      'revisions',
      'jobs',
      'job',
    ])
  })

  it('exposes that list once in the preload and does not re-export ipcRenderer', () => {
    const source = read('src/preload/index.ts')
    expect(source.match(/contextBridge\.exposeInMainWorld/g)).toHaveLength(1)
    expect(source).toMatch(/exposeInMainWorld\(\s*['"]studio['"]\s*,\s*bridge\s*\)/)
    expect(source).toContain('operationNames')
    expect(source).toContain('__carouselPreloadIsolated')
    expect(source).not.toMatch(/\bexport\b/)
    expect(source).toMatch(/import\s*\{[^}]*\bipcRenderer\b[^}]*\}\s*from\s*['"]electron['"]/)
    expect(source.match(/ipcRenderer\.\w+/g)).toEqual([
      'ipcRenderer.invoke',
      'ipcRenderer.on',
      'ipcRenderer.removeListener',
    ])
    expect(source).toContain('onJobProgress')
    expect(source).toContain("'job-progress'")
  })

  it('imports the operation module from main, preload, and the renderer', () => {
    expect(read('src/main/index.ts')).toContain("from '../shared/operations'")
    expect(read('src/preload/index.ts')).toContain("from '../shared/operations'")
    expect(read('src/renderer/src/App.tsx')).toContain("from '../../shared/operations'")
    expect(read('src/renderer/src/env.d.ts')).toContain("from '../../shared/operations'")
  })

  it('sets the product name before the app is ready and does not read userData before ready', () => {
    const main = read('src/main/index.ts')
    const setNameAt = main.indexOf('app.setName(productName)')
    const readyAt = main.indexOf('app.whenReady')
    const userDataAt = main.indexOf("getPath('userData')")
    expect(setNameAt).toBeGreaterThan(-1)
    expect(readyAt).toBeGreaterThan(setNameAt)
    if (userDataAt !== -1) {
      expect(userDataAt).toBeGreaterThan(readyAt)
    }
    expect(main).toContain('contextIsolation: true')
    expect(main).toContain('nodeIntegration: false')
    expect(main).toContain('sandbox: true')
  })

  it('allows local scripts only in the content security policy', () => {
    const html = read('src/renderer/index.html')
    expect(html).toContain(`content="${contentSecurityPolicy}"`)
    expect(contentSecurityPolicy).toContain("script-src 'self'")
    expect(contentSecurityPolicy).not.toMatch(/https?:/)
  })

  it('does not import the MS-0 harness', () => {
    const offenders = sourceFiles(join(root, 'src')).filter((file) =>
      readFileSync(file, 'utf8').includes('spikes/ms0'),
    )
    expect(offenders).toEqual([])
  })

  it('does not hard-code the product name in the renderer', () => {
    const app = read('src/renderer/src/App.tsx')
    const html = read('src/renderer/index.html')
    expect(app).not.toContain('Carousel Studio')
    expect(app).not.toContain(appId)
    expect(html).not.toContain('Carousel Studio')
    expect(app).toContain('window.studio.me()')
  })
})
