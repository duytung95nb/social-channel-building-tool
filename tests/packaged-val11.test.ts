import { type ChildProcess, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { arch, platform, tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { killTree, waitForExit } from './helpers/electron-process'

const root = join(import.meta.dirname, '..')
const packagedBinary = join(
  root,
  'dist/mac-arm64/Carousel Studio.app/Contents/MacOS/Carousel Studio',
)

const anthropicSecret = 'fixture-us13-anthropic-secret-9f3a'
const openaiSecret = 'fixture-us13-openai-secret-7c2b'

let child: ChildProcess | undefined
let userData: string | undefined
let probeFile: string | undefined

afterEach(async () => {
  if (child?.pid) {
    killTree(child.pid)
    await waitForExit(child)
  }
  child = undefined
  if (userData) rmSync(userData, { recursive: true, force: true })
  if (probeFile) rmSync(probeFile, { force: true })
  userData = undefined
  probeFile = undefined
})

it.skipIf(platform() !== 'darwin' || arch() !== 'arm64' || !existsSync(packagedBinary))(
  'searches packaged user-data files for the fixture secret and reads last4 only',
  async () => {
    userData = mkdtempSync(join(tmpdir(), 'carousel-studio-packaged-val11-'))
    probeFile = join(tmpdir(), `carousel-studio-packaged-val11-${process.pid}.json`)
    rmSync(probeFile, { force: true })

    const env = { ...process.env }
    delete env.ELECTRON_RENDERER_URL
    delete env.ELECTRON_RUN_AS_NODE
    delete env.NODE_OPTIONS
    env.CAROUSEL_STUDIO_USER_DATA = userData
    env.CAROUSEL_STUDIO_VAL11_FILE = probeFile
    env.CAROUSEL_STUDIO_FAKE_PROVIDER = '1'
    env.CAROUSEL_STUDIO_FIXTURE_ANTHROPIC = anthropicSecret
    env.CAROUSEL_STUDIO_FIXTURE_OPENAI = openaiSecret

    child = spawn(packagedBinary, [], {
      cwd: root,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })

    const deadline = Date.now() + 30_000
    while (Date.now() < deadline && !existsSync(probeFile) && child.exitCode === null) {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    expect(existsSync(probeFile), 'packaged VAL-11 probe file was not published').toBe(true)

    const payload = JSON.parse(readFileSync(probeFile, 'utf8')) as {
      error?: string
      sqliteHasFixtureSecret?: boolean
      encHasFixtureSecret?: boolean
      bodyHasFixtureSecret?: boolean
      anthropicFieldCleared?: boolean
      openaiFieldCleared?: boolean
      anthropic?: { last4?: string; configured?: boolean; status?: string }
      openai?: { last4?: string; configured?: boolean; status?: string }
      anthropicKeys?: string[]
      openaiKeys?: string[]
    }
    expect(payload.error).toBeUndefined()
    expect(payload.sqliteHasFixtureSecret, 'plaintext fixture secret found in studio.sqlite').toBe(
      false,
    )
    expect(payload.encHasFixtureSecret, 'plaintext fixture secret found in credentials.enc').toBe(
      false,
    )
    expect(payload.bodyHasFixtureSecret, 'plaintext fixture secret found in the renderer').toBe(false)
    expect(payload.anthropicFieldCleared).toBe(true)
    expect(payload.openaiFieldCleared).toBe(true)
    expect(payload.anthropic).toMatchObject({
      configured: true,
      last4: anthropicSecret.slice(-4),
      status: 'valid',
    })
    expect(payload.openai).toMatchObject({
      configured: true,
      last4: openaiSecret.slice(-4),
      status: 'valid',
    })
    expect(payload.anthropicKeys).toEqual(['configured', 'last4', 'status', 'verifiedAt'])
    expect(payload.openaiKeys).toEqual(['configured', 'last4', 'status', 'verifiedAt'])
  },
)
