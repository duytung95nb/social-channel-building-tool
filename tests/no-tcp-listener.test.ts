import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { arch, homedir, platform, release, tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import strings from '../src/shared/locales/vi.json'

const require = createRequire(import.meta.url)
const root = join(import.meta.dirname, '..')
const electronBinary = require('electron') as string

type ReadyPayload = {
  error?: string
  url?: string
  title?: string
  body?: string
  windowTitle?: string
  me?: {
    appId: string
    productName: string
    title: string
    profile: null
    outputFolderSet: boolean
    retention: string
  }
  outputFolder?: { status: string; outputFolder?: string; provesLaterWrite?: boolean }
  bridgeKeys?: string[]
  hasIpcRenderer?: boolean
  hasRequire?: boolean
  hasProcess?: boolean
  preloadGlobalLeaked?: boolean
  preferences?: {
    contextIsolation?: boolean
    nodeIntegration?: boolean
    sandbox?: boolean
  }
}

let child: ChildProcess | undefined
let userData: string | undefined
let readyFile: string | undefined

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

function listeningTcp(pids: number[]): string[] {
  let output = ''
  try {
    output = execFileSync('lsof', ['-nP', '-iTCP', '-sTCP:LISTEN'], { encoding: 'utf8' })
  } catch (error) {
    const failed = error as { status?: number; stdout?: string }
    if (failed.status === 1) return []
    throw error
  }

  const wanted = new Set(pids)
  return output.split('\n').filter((line) => {
    const pid = Number(line.trim().split(/\s+/)[1])
    return wanted.has(pid)
  })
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

async function readReady(file: string, proc: ChildProcess): Promise<ReadyPayload> {
  const stdout: string[] = []
  const stderr: string[] = []
  proc.stdout?.on('data', (chunk: Buffer) => stdout.push(chunk.toString()))
  proc.stderr?.on('data', (chunk: Buffer) => stderr.push(chunk.toString()))

  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (existsSync(file)) {
      return JSON.parse(readFileSync(file, 'utf8')) as ReadyPayload
    }
    if (proc.exitCode !== null) break
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  throw new Error(
    `Electron did not publish a ready file.\nstdout:\n${stdout.join('')}\nstderr:\n${stderr.join('')}`,
  )
}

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

it('launches the built shell with no dev server and no TCP listener', async () => {
  const host = `${platform()} ${release()} ${arch()}`
  const mainBundle = join(root, 'out/main/index.js')
  expect(existsSync(mainBundle), 'run electron-vite build before this test').toBe(true)

  const realUserData =
    platform() === 'darwin'
      ? join(homedir(), 'Library', 'Application Support', 'Carousel Studio')
      : undefined
  const realUserDataExisted = realUserData ? existsSync(realUserData) : false

  userData = mkdtempSync(join(tmpdir(), 'carousel-studio-user-data-'))
  readyFile = join(tmpdir(), `carousel-studio-ready-${process.pid}.json`)
  rmSync(readyFile, { force: true })

  const env = { ...process.env }
  delete env.ELECTRON_RENDERER_URL
  delete env.ELECTRON_RUN_AS_NODE
  delete env.NODE_OPTIONS
  env.CAROUSEL_STUDIO_USER_DATA = userData
  env.CAROUSEL_STUDIO_READY_FILE = readyFile

  child = spawn(electronBinary, ['.'], {
    cwd: root,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  const payload = await readReady(readyFile, child)
  expect(payload.error, JSON.stringify(payload)).toBeUndefined()

  const pids = child.pid ? descendantPids(child.pid) : []
  expect(pids.length).toBeGreaterThan(0)
  expect(listeningTcp(pids), `TCP listeners on ${host}; pids ${pids.join(',')}`).toEqual([])

  expect(payload.me).toEqual({
    appId: 'app.carouselstudio.desktop',
    productName: 'Carousel Studio',
    title: 'Carousel Studio',
    profile: null,
    outputFolderSet: false,
    retention: strings.app.retention,
  })
  expect(payload.outputFolder).toEqual({
    status: 'unchecked',
    outputFolder: 'output/',
    provesLaterWrite: false,
  })
  expect(payload.bridgeKeys).toEqual(['me', 'outputFolder', 'logRendererError'])
  expect(payload.hasIpcRenderer).toBe(false)
  expect(payload.hasRequire).toBe(false)
  expect(payload.hasProcess).toBe(false)
  expect(payload.preloadGlobalLeaked).toBe(false)
  expect(payload.title).toBe('Carousel Studio')
  expect(payload.body).toContain('Carousel Studio')
  expect(payload.body).toContain(strings.firstLaunch.nameHint)
  expect(payload.body).toContain(strings.firstLaunch.nameLabel)
  expect(payload.body).toContain(strings.firstLaunch.continue)
  expect(payload.body).toContain(strings.app.retention)
  expect(payload.body).not.toContain('Brief mới')
  expect(payload.body).not.toContain(strings.errors.output_folder_unwritable)
  expect(payload.windowTitle).toBe('Carousel Studio')
  expect(payload.url?.startsWith('file:')).toBe(true)
  expect(payload.preferences).toEqual({
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
  })
  expect(existsSync(join(userData, 'studio.sqlite'))).toBe(true)
  expect(existsSync(join(userData, 'credentials.enc'))).toBe(false)
  expect(existsSync(join(userData, 'output'))).toBe(false)
  if (realUserData && !realUserDataExisted) {
    expect(existsSync(realUserData)).toBe(false)
  }

  console.info(`no-tcp-listener host ${host}`)
})
