import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(),
    getVersion: vi.fn(),
  },
  shell: {
    openExternal: vi.fn(async () => undefined),
  },
}))

import { app, shell } from 'electron'
import { closeDb, getDb } from '../../src/main/db'
import { openPublishedSource, readSettings, readSettingsFromArgs } from '../../src/main/settings'
import { sourceUrlForVersion } from '../../src/shared/release'
import strings from '../../src/shared/locales/vi.json'

const root = join(import.meta.dirname, '../..')

describe('Cài đặt version and source', () => {
  let tempDir: string

  beforeEach(() => {
    closeDb()
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-settings-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
    vi.mocked(app.getVersion).mockReturnValue('0.0.0')
    vi.mocked(shell.openExternal).mockReset()
    vi.mocked(shell.openExternal).mockResolvedValue(undefined)
  })

  afterEach(() => {
    closeDb()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('returns the running version and the source URL for that version', async () => {
    expect(readSettings()).toEqual({
      version: '0.0.0',
      sourceUrl: sourceUrlForVersion('0.0.0'),
    })
    expect(await readSettingsFromArgs([])).toEqual({
      version: '0.0.0',
      sourceUrl: sourceUrlForVersion('0.0.0'),
    })
  })

  it('opens only the published source URL', async () => {
    const opened = await readSettingsFromArgs([{ action: 'openSource', url: 'https://example.com' }])
    expect(shell.openExternal).toHaveBeenCalledWith(sourceUrlForVersion('0.0.0'))
    expect(opened).toEqual({
      version: '0.0.0',
      sourceUrl: sourceUrlForVersion('0.0.0'),
      opened: true,
    })
  })

  it('logs a sanitized failure when the source link cannot open', async () => {
    vi.mocked(shell.openExternal).mockRejectedValue(new Error('blocked'))
    const failed = await openPublishedSource()
    expect(failed).toMatchObject({
      version: '0.0.0',
      sourceUrl: sourceUrlForVersion('0.0.0'),
      opened: false,
      message: strings.errors.source_open_failed,
    })
    const row = getDb()
      .prepare('SELECT phase, component, message FROM errorLogs')
      .get() as { phase: string; component: string; message: string }
    expect(row).toEqual({
      phase: 'ipc',
      component: 'settings',
      message: strings.errors.source_open_failed,
    })
  })

  it('keeps Cài đặt copy in the Vietnamese resource and leaves the updater out', () => {
    const appSource = readFileSync(join(root, 'src/renderer/src/App.tsx'), 'utf8')
    expect(strings.settings.title).toBe('Cài đặt')
    expect(appSource).toContain("t('settings.title')")
    expect(appSource).toContain("t('settings.versionLabel')")
    expect(appSource).toContain("t('settings.sourceLabel')")
    expect(appSource).toContain('window.studio.settings()')
    expect(appSource).not.toContain('checkForUpdate')
    expect(appSource).not.toContain('Brief mới')
    expect(appSource).toContain('window.studio.setCredential')
    expect(appSource).toContain('window.studio.updateModelSettings')
    expect(appSource).toContain("t('modelSettings.scriptLabel')")
  })
})
