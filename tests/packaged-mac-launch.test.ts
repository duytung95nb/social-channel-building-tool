import { type ChildProcess, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { arch, platform, tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import packageJson from '../package.json'
import { sourceUrlForVersion } from '../src/shared/release'
import { descendantPids, killTree, listeningTcp, waitForExit } from './helpers/electron-process'

const root = join(import.meta.dirname, '..')
const appVersion = packageJson.version
const packagedBinary = join(
  root,
  'dist/mac-arm64/Carousel Studio.app/Contents/MacOS/Carousel Studio',
)

let child: ChildProcess | undefined
let userData: string | undefined
let readyFile: string | undefined

afterEach(async () => {
  if (child?.pid) {
    killTree(child.pid)
    await waitForExit(child)
  }
  child = undefined
  if (userData) rmSync(userData, { recursive: true, force: true })
  if (readyFile) rmSync(readyFile, { force: true })
  userData = undefined
  readyFile = undefined
})

it.skipIf(platform() !== 'darwin' || arch() !== 'arm64' || !existsSync(packagedBinary))(
  'launches the local mac arm64 package with version, source URL, and no TCP listener',
  async () => {
    userData = mkdtempSync(join(tmpdir(), 'carousel-studio-packaged-'))
    readyFile = join(tmpdir(), `carousel-studio-packaged-ready-${process.pid}.json`)
    rmSync(readyFile, { force: true })

    const env = { ...process.env }
    delete env.ELECTRON_RENDERER_URL
    delete env.ELECTRON_RUN_AS_NODE
    delete env.NODE_OPTIONS
    env.CAROUSEL_STUDIO_USER_DATA = userData
    env.CAROUSEL_STUDIO_READY_FILE = readyFile

    child = spawn(packagedBinary, [], {
      cwd: root,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })

    const deadline = Date.now() + 30_000
    while (Date.now() < deadline && !existsSync(readyFile) && child.exitCode === null) {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    expect(existsSync(readyFile), 'packaged app did not publish a ready file').toBe(true)

    const payload = JSON.parse(readFileSync(readyFile, 'utf8')) as {
      error?: string
      body?: string
      settings?: { version: string; sourceUrl: string }
      bridgeKeys?: string[]
    }
    expect(payload.error).toBeUndefined()
    expect(payload.body).toContain('Cài đặt')
    expect(payload.settings).toEqual({
      version: appVersion,
      sourceUrl: sourceUrlForVersion(appVersion),
    })
    expect(payload.bridgeKeys).toEqual([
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
      'onJobProgress',
    ])

    const pids = child.pid ? descendantPids(child.pid) : []
    expect(pids.length).toBeGreaterThan(0)
    expect(listeningTcp(pids)).toEqual([])
    expect(existsSync(join(userData, 'credentials.enc'))).toBe(false)
  },
)
