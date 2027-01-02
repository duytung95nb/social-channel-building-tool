import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { platform, tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(),
  },
  shell: {
    openPath: vi.fn(async () => ''),
  },
}))

import { app, shell } from 'electron'
import { closeDb, getDb } from '../../src/main/db'
import {
  probeExistingProfile,
  readMeFromArgs,
  readOutputFolder,
  readOutputFolderFromArgs,
  resetFirstLaunchState,
} from '../../src/main/first-launch'
import { probeOutputDirectory, type ProbeFs } from '../../src/main/output-probe'
import { createProfile } from '../../src/main/profile'
import { presentFirstLaunch } from '../../src/shared/first-launch-view'
import strings from '../../src/shared/locales/vi.json'

const root = join(import.meta.dirname, '../..')

function read(relativePath: string): string {
  return readFileSync(join(root, relativePath), 'utf8')
}

function probeFiles(directory: string): string[] {
  if (!existsSync(directory) || !statSync(directory).isDirectory()) return []
  return readdirSync(directory).filter((name) => name.startsWith('.write-probe-'))
}

describe('first launch profile and output probe', () => {
  let tempDir: string

  beforeEach(() => {
    closeDb()
    resetFirstLaunchState()
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-first-launch-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
    vi.mocked(shell.openPath).mockReset()
    vi.mocked(shell.openPath).mockResolvedValue('')
  })

  afterEach(() => {
    closeDb()
    resetFirstLaunchState()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('writes one profile row and removes the probe file when the folder is writable', async () => {
    const dir = join(tempDir, 'output')
    const writes: { path: string; data: string }[] = []
    const removed: string[] = []
    const fsOps: ProbeFs = {
      mkdirSync: (path, options) => {
        mkdirSync(path, options)
      },
      writeFileSync: (path, data) => {
        writes.push({ path, data })
        writeFileSync(path, data)
      },
      unlinkSync: (path) => {
        removed.push(path)
        unlinkSync(path)
      },
    }
    const first = probeOutputDirectory(dir, fsOps)
    const second = probeOutputDirectory(dir, fsOps)

    expect(first).toEqual({
      status: 'ok',
      outputFolder: 'output/',
      provesLaterWrite: false,
      location: dir,
    })
    expect(second).toEqual(first)
    expect(writes).toHaveLength(2)
    expect(writes[0].data).toBe('')
    expect(writes[1].data).toBe('')
    expect(writes[0].path).not.toBe(writes[1].path)
    expect(removed).toEqual([writes[0].path, writes[1].path])
    expect(existsSync(writes[0].path)).toBe(false)
    expect(existsSync(writes[1].path)).toBe(false)
    expect(probeFiles(dir)).toEqual([])

    const me = readMeFromArgs([{ displayName: '  Trân  ', outputFolder: '/etc' }])
    const folder = await readOutputFolder()
    expect(me.profile?.displayName).toBe('Trân')
    expect(me.profile?.outputFolder).toBe('output/')
    expect(me.outputFolderSet).toBe(true)
    expect(me.retention).toBe(strings.app.retention)
    expect(me.message).toBeUndefined()
    expect(folder).toMatchObject({
      status: 'ok',
      outputFolder: 'output/',
      provesLaterWrite: false,
      location: dir,
    })

    const rows = getDb().prepare('SELECT * FROM profile').all() as {
      displayName: string
      outputFolder: string
      defaultStyleId: string
      modelConfig: string
    }[]
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      displayName: 'Trân',
      outputFolder: 'output/',
      defaultStyleId: '',
      modelConfig: JSON.stringify({
        script: 'claude-sonnet-5-5',
        rewritePrompts: 'claude-sonnet-5-5',
        image: 'gpt-image-2.6-sunburst',
        imageQuality: 'high',
      }),
    })
    expect(me.modelConfig).toEqual({
      script: 'claude-sonnet-5-5',
      rewritePrompts: 'claude-sonnet-5-5',
      image: 'gpt-image-2.6-sunburst',
      imageQuality: 'high',
    })

    const again = readMeFromArgs([{ displayName: 'Khác' }])
    expect(again.profile?.id).toBe(me.profile?.id)
    expect(again.profile?.displayName).toBe('Trân')
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM profile').get()).toEqual({ count: 1 })
    expect(probeFiles(dir)).toEqual([])
    expect(existsSync(join(dir, 'meta.json'))).toBe(false)
    expect(existsSync(join(tempDir, 'credentials.enc'))).toBe(false)
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM errorLogs').get()).toEqual({ count: 0 })

    const view = presentFirstLaunch({
      profile: me.profile,
      folder,
      retention: me.retention,
    })
    expect(view.checked).toEqual({
      displayName: 'Trân',
      message: strings.firstLaunch.checked,
      retention: strings.app.retention,
    })
    expect(view.folderFailure).toBeNull()
    expect(view.askForName).toBe(false)
    expect(view.briefEnabled).toBe(false)
    expect(view.provesLaterWrite).toBe(false)
  })

  it('rejects a blank name and does not create the profile or the folder', async () => {
    const me = readMeFromArgs([{ displayName: '   ' }])
    const folder = await readOutputFolder()
    expect(me.profile).toBeNull()
    expect(me.outputFolderSet).toBe(false)
    expect(me.message).toBe(strings.firstLaunch.nameRequired)
    expect(existsSync(join(tempDir, 'output'))).toBe(false)
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM profile').get()).toEqual({ count: 0 })

    const ignored = readMeFromArgs([{ displayName: 4, outputFolder: '/etc' }])
    expect(ignored.profile).toBeNull()

    const view = presentFirstLaunch({
      profile: me.profile,
      folder,
      nameMessage: me.message,
      retention: me.retention,
    })
    expect(view.askForName).toBe(true)
    expect(view.nameMessage).toBe(strings.firstLaunch.nameRequired)
    expect(view.checked).toBeNull()
    expect(view.folderFailure).toBeNull()
    expect(view.briefEnabled).toBe(false)
  })

  it('fails when output is replaced by a file and Kiểm tra lại probes again', async () => {
    const dir = join(tempDir, 'output')
    writeFileSync(dir, 'not-a-directory')

    const me = readMeFromArgs([{ displayName: 'Trân' }])
    const failed = await readOutputFolder()
    expect(me.profile?.displayName).toBe('Trân')
    expect(me.outputFolderSet).toBe(true)
    expect(failed).toMatchObject({
      status: 'failed',
      outputFolder: 'output/',
      provesLaterWrite: false,
      location: dir,
      message: strings.errors.output_folder_unwritable,
    })

    const blocked = presentFirstLaunch({
      profile: me.profile,
      folder: failed,
      retention: me.retention,
    })
    expect(blocked.checked).toBeNull()
    expect(blocked.folderFailure).toEqual({
      displayName: 'Trân',
      message: strings.errors.output_folder_unwritable,
      location: dir,
      folderLabel: strings.firstLaunch.folderLabel,
      recheckLabel: strings.firstLaunch.recheck,
    })
    expect(blocked.briefEnabled).toBe(false)
    expect(blocked.provesLaterWrite).toBe(false)

    const row = getDb()
      .prepare('SELECT phase, component, message, detail FROM errorLogs')
      .get() as { phase: string; component: string; message: string; detail: string }
    expect(row.phase).toBe('file')
    expect(row.component).toBe('output-folder')
    expect(row.message).toBe(strings.errors.output_folder_unwritable)
    expect(JSON.parse(row.detail).location).toBe(dir)
    expect(row.detail).not.toMatch(/sk-|api[_-]?key/i)

    const logsDir = join(tempDir, 'logs')
    const files = readdirSync(logsDir)
    expect(files).toHaveLength(1)
    const jsonl = readFileSync(join(logsDir, files[0]), 'utf8')
    const logged = JSON.parse(jsonl.trim()) as {
      message: string
      detail?: { location?: string }
    }
    expect(logged.message).toBe(strings.errors.output_folder_unwritable)
    expect(logged.detail?.location).toBe(dir)
    expect(jsonl).not.toMatch(/sk-|api[_-]?key/i)

    unlinkSync(dir)
    const restored = await readOutputFolderFromArgs([{ action: 'recheck', path: '/etc' }])
    expect(restored).toMatchObject({
      status: 'ok',
      outputFolder: 'output/',
      provesLaterWrite: false,
      location: dir,
    })
    expect(probeFiles(dir)).toEqual([])
    expect(existsSync(join(dir, 'meta.json'))).toBe(false)

    const open = presentFirstLaunch({
      profile: me.profile,
      folder: restored,
      retention: me.retention,
    })
    expect(open.folderFailure).toBeNull()
    expect(open.checked?.message).toBe(strings.firstLaunch.checked)
    expect(open.briefEnabled).toBe(false)
    expect(open.provesLaterWrite).toBe(false)
  })

  it('fails when the output folder is read-only and Kiểm tra lại probes again', async () => {
    const me = readMeFromArgs([{ displayName: 'Trân' }])
    const dir = join(tempDir, 'output')
    expect((await readOutputFolder()).status).toBe('ok')
    if (platform() === 'win32') {
      // Directory mode bits do not make a Windows folder unwritable. Occupy the path instead.
      rmSync(dir, { recursive: true, force: true })
      writeFileSync(dir, 'not-a-directory')
    } else {
      chmodSync(dir, 0o555)
    }
    try {
      const failed = await readOutputFolder({ action: 'recheck' })
      expect(failed).toMatchObject({
        status: 'failed',
        outputFolder: 'output/',
        provesLaterWrite: false,
        location: dir,
        message: strings.errors.output_folder_unwritable,
      })
      expect(probeFiles(dir)).toEqual([])
      const view = presentFirstLaunch({
        profile: me.profile,
        folder: failed,
        retention: me.retention,
      })
      expect(view.checked).toBeNull()
      expect(view.folderFailure?.recheckLabel).toBe(strings.firstLaunch.recheck)
      expect(view.briefEnabled).toBe(false)
      expect(view.provesLaterWrite).toBe(false)
    } finally {
      if (platform() === 'win32') {
        rmSync(dir, { force: true })
        mkdirSync(dir, { recursive: true })
      } else {
        chmodSync(dir, 0o755)
      }
    }

    const restored = await readOutputFolder({ action: 'recheck' })
    expect(restored).toMatchObject({
      status: 'ok',
      provesLaterWrite: false,
      location: dir,
    })
    expect(probeFiles(dir)).toEqual([])
  })

  it('does not treat an unchecked folder as ready', async () => {
    const created = createProfile('Trân')
    expect(created.ok).toBe(true)
    resetFirstLaunchState()
    const me = readMeFromArgs([])
    const folder = await readOutputFolder()
    expect(folder).toEqual({
      status: 'unchecked',
      outputFolder: 'output/',
      provesLaterWrite: false,
    })
    expect(existsSync(join(tempDir, 'output'))).toBe(false)
    const view = presentFirstLaunch({
      profile: me.profile,
      folder,
      retention: me.retention,
    })
    expect(view.needsRecheck).toBe(true)
    expect(view.recheckLabel).toBe(strings.firstLaunch.recheck)
    expect(view.checked).toBeNull()
    expect(view.briefEnabled).toBe(false)

    probeExistingProfile()
    const checked = await readOutputFolder()
    expect(checked.status).toBe('ok')
    expect(probeFiles(join(tempDir, 'output'))).toEqual([])

    closeDb()
    resetFirstLaunchState()
    rmSync(tempDir, { recursive: true, force: true })
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-first-launch-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
    probeExistingProfile()
    expect(existsSync(join(tempDir, 'output'))).toBe(false)
    expect(await readOutputFolder()).toEqual({
      status: 'unchecked',
      outputFolder: 'output/',
      provesLaterWrite: false,
    })
  })

  it('opens the fixed output directory and reports a failure from the opener', async () => {
    const dir = join(tempDir, 'output')
    const opened = await readOutputFolder({ action: 'open' })
    expect(shell.openPath).toHaveBeenCalledWith(dir)
    expect(opened).toEqual({
      status: 'opened',
      outputFolder: 'output/',
      provesLaterWrite: false,
      location: dir,
    })

    vi.mocked(shell.openPath).mockResolvedValue('denied')
    const failed = await readOutputFolderFromArgs([{ action: 'open', path: '/etc' }])
    expect(shell.openPath).toHaveBeenLastCalledWith(dir)
    expect(failed).toMatchObject({
      status: 'failed',
      message: strings.errors.output_folder_open_failed,
      location: dir,
      provesLaterWrite: false,
    })
    const count = getDb().prepare('SELECT COUNT(*) AS count FROM errorLogs').get() as { count: number }
    expect(count.count).toBe(1)

    const ignored = await readOutputFolderFromArgs([{ action: 'delete' }])
    expect(ignored.status).toBe('unchecked')
  })
})

describe('first launch sources', () => {
  it('keeps the folder error in the string resource and leaves Brief mới out', () => {
    const probe = read('src/main/output-probe.ts')
    const app = read('src/renderer/src/App.tsx')
    const main = read('src/main/index.ts')
    expect(strings.errors.output_folder_unwritable).toBe('Không thể ghi vào thư mục đầu ra')
    expect(probe).toContain("t('errors.output_folder_unwritable')")
    expect(probe).not.toContain('Không thể ghi')
    expect(app).toContain('presentFirstLaunch')
    expect(app).toContain("action: 'recheck'")
    expect(app).toContain('window.studio.me()')
    expect(app).not.toContain('Brief mới')
    expect(app).not.toContain('Không thể ghi')
    expect(app).toContain('setCredential')
    expect(app).toContain('type="password"')
    expect(app).toContain("t('credentials.briefNew')")
    expect(app).toContain("t('credentials.missingBanner')")
    expect(main).toContain('probeExistingProfile()')
    expect(main).toContain('readMeFromArgs')
    expect(main).toContain('readOutputFolderFromArgs')
  })
})
