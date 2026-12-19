import { type ChildProcess, spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, platform, tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { expect, it } from 'vitest'
import { killTree, waitForExit } from './helpers/electron-process'

const require = createRequire(import.meta.url)
const root = join(import.meta.dirname, '..')
const electronBinary = require('electron') as string
const htmlPath = join(root, 'out/renderer/index.html')

async function waitForMissingRoot(
  userData: string,
  proc: ChildProcess,
): Promise<{ file: string; text: string; stdout: string; stderr: string }> {
  const stdout: string[] = []
  const stderr: string[] = []
  proc.stdout?.on('data', (chunk: Buffer) => stdout.push(chunk.toString()))
  proc.stderr?.on('data', (chunk: Buffer) => stderr.push(chunk.toString()))

  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    const logsDir = join(userData, 'logs')
    if (existsSync(logsDir)) {
      const files = readdirSync(logsDir).filter((name) => /^studio-\d{4}-\d{2}-\d{2}\.jsonl$/.test(name))
      for (const name of files) {
        const text = readFileSync(join(logsDir, name), 'utf8')
        if (text.includes('Missing #root')) {
          return { file: name, text, stdout: stdout.join(''), stderr: stderr.join('') }
        }
      }
    }
    if (proc.exitCode !== null) break
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  throw new Error(
    `Renderer failure was not appended to logs/studio-YYYY-MM-DD.jsonl.\nstdout:\n${stdout.join('')}\nstderr:\n${stderr.join('')}`,
  )
}

it('appends a missing #root renderer failure through the preload log', async () => {
  expect(existsSync(join(root, 'out/main/index.js')), 'run electron-vite build before this test').toBe(true)
  const original = readFileSync(htmlPath, 'utf8')
  const realUserData =
    platform() === 'darwin' ? join(homedir(), 'Library', 'Application Support', 'Carousel Studio') : undefined
  const realUserDataExisted = realUserData ? existsSync(realUserData) : false

  let child: ChildProcess | undefined
  let userData: string | undefined
  try {
    const patched = original.replace('<div id="root"></div>', '')
    expect(patched, 'built index.html should contain <div id="root"></div>').not.toBe(original)
    writeFileSync(htmlPath, patched)

    userData = mkdtempSync(join(tmpdir(), 'carousel-studio-renderer-log-'))
    const env = { ...process.env }
    delete env.ELECTRON_RENDERER_URL
    delete env.ELECTRON_RUN_AS_NODE
    delete env.NODE_OPTIONS
    delete env.CAROUSEL_STUDIO_READY_FILE
    env.CAROUSEL_STUDIO_USER_DATA = userData

    child = spawn(electronBinary, ['.'], {
      cwd: root,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })

    const found = await waitForMissingRoot(userData, child)
    const lines = found.text.split('\n').filter((line) => line.length > 0)
    expect(lines).toHaveLength(1)
    const parsed = JSON.parse(lines[0]) as {
      phase: string
      component: string
      message: string
      timestamp: string
    }
    expect(parsed.message).toBe('Missing #root')
    expect(parsed.phase).toBe('renderer')
    expect(parsed.component).toBe('renderer')
    const date = found.file.slice('studio-'.length, -'.jsonl'.length)
    expect(parsed.timestamp.startsWith(date)).toBe(true)

    if (child.pid) {
      killTree(child.pid)
      await waitForExit(child)
    }

    const database = new Database(join(userData, 'studio.sqlite'), { readonly: true })
    try {
      const row = database
        .prepare('SELECT message, phase, component, retryable FROM errorLogs WHERE message = ?')
        .get('Missing #root') as
        | { message: string; phase: string; component: string; retryable: number | null }
        | undefined
      expect(row).toEqual({
        message: 'Missing #root',
        phase: 'renderer',
        component: 'renderer',
        retryable: null,
      })
    } finally {
      database.close()
    }

    if (realUserData && !realUserDataExisted) {
      expect(existsSync(realUserData)).toBe(false)
    }
  } finally {
    writeFileSync(htmlPath, original)
    if (child?.pid) {
      killTree(child.pid)
      await waitForExit(child)
    }
    if (userData) rmSync(userData, { recursive: true, force: true })
  }
})
