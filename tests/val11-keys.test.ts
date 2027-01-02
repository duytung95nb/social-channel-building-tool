import { type ChildProcess, spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { killTree, waitForExit } from './helpers/electron-process'

const require = createRequire(import.meta.url)
const root = join(import.meta.dirname, '..')
const electronBinary = require('electron') as string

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

it('stores fixture keys without leaving the secret in sqlite, credentials.enc, or the bridge read', async () => {
  const mainBundle = join(root, 'out/main/index.js')
  expect(existsSync(mainBundle), 'run electron-vite build before this test').toBe(true)

  userData = mkdtempSync(join(tmpdir(), 'carousel-studio-val11-'))
  probeFile = join(tmpdir(), `carousel-studio-val11-${process.pid}.json`)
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

  child = spawn(electronBinary, ['.'], {
    cwd: root,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  const deadline = Date.now() + 30_000
  while (Date.now() < deadline && !existsSync(probeFile) && child.exitCode === null) {
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  expect(existsSync(probeFile), 'VAL-11 probe file was not published').toBe(true)

  const payload = JSON.parse(readFileSync(probeFile, 'utf8')) as {
    error?: string
    anthropic?: { configured?: boolean; last4?: string; status?: string }
    openai?: { configured?: boolean; last4?: string; status?: string }
    anthropicKeys?: string[]
    openaiKeys?: string[]
    anthropicFieldCleared?: boolean
    openaiFieldCleared?: boolean
    sqliteHasFixtureSecret?: boolean
    encHasFixtureSecret?: boolean
    bodyHasFixtureSecret?: boolean
    credentialsEncExists?: boolean
  }
  expect(payload.error).toBeUndefined()
  expect(payload.credentialsEncExists).toBe(true)
  expect(payload.sqliteHasFixtureSecret, 'plaintext fixture secret found in studio.sqlite').toBe(
    false,
  )
  expect(payload.encHasFixtureSecret, 'plaintext fixture secret found in credentials.enc').toBe(false)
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
})
