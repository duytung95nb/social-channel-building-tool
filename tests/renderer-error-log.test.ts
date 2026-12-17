import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, platform, tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const root = join(import.meta.dirname, '..')
const electronBinary = require('electron') as string
const htmlPath = join(root, 'out/renderer/index.html')

function descendantPids(rootPid: number): number[] {
  const output = execFileSync('ps', ['-axo', 'pid=,ppid='], { encoding: 'utf8' })
  const children = new Map<number, number[]>()
  for (const line of output.trim().split('\n')) {
    const [pidText, parentText] = line.trim().split(/\s+/)
    const pid = Number(pidText)
    const parent = Number(parentText)
    if (!Number.isInteger(pid) || !Number.isInteger(parent)) continue
    const list = children.get(parent) ?? []
    list.push(pid)
    children.set(parent, list)
  }

  const pids: number[] = []
  const stack = [rootPid]
  while (stack.length > 0) {
    const current = stack.pop()
    if (current === undefined) break
    pids.push(current)
    for (const next of children.get(current) ?? []) stack.push(next)
  }
  return pids
}

function killTree(pid: number): void {
  for (const current of descendantPids(pid).reverse()) {
    try {
      process.kill(current, 'SIGTERM')
    } catch {
      // The process already exited.
    }
  }
}

function waitForExit(proc: ChildProcess): Promise<void> {
  if (proc.exitCode !== null || proc.signalCode !== null) return Promise.resolve()
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (proc.pid) {
        for (const current of descendantPids(proc.pid).reverse()) {
          try {
            process.kill(current, 'SIGKILL')
          } catch {
            // The process already exited.
          }
        }
      }
      resolve()
    }, 5_000)
    proc.once('exit', () => {
      clearTimeout(timer)
      resolve()
    })
  })
}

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
