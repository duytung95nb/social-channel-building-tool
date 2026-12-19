import { type ChildProcess, execFileSync } from 'node:child_process'
import { platform } from 'node:os'

export function descendantPids(rootPid: number): number[] {
  const children = new Map<number, number[]>()

  if (platform() === 'win32') {
    const output = execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        'Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId | ConvertTo-Csv -NoTypeInformation',
      ],
      { encoding: 'utf8' },
    )
    for (const line of output.trim().split(/\r?\n/).slice(1)) {
      const [pidText, parentText] = line.replaceAll('"', '').split(',')
      const pid = Number(pidText)
      const parent = Number(parentText)
      if (!Number.isInteger(pid) || !Number.isInteger(parent)) continue
      const list = children.get(parent) ?? []
      list.push(pid)
      children.set(parent, list)
    }
  } else {
    const output = execFileSync('ps', ['-axo', 'pid=,ppid='], { encoding: 'utf8' })
    for (const line of output.trim().split('\n')) {
      const [pidText, parentText] = line.trim().split(/\s+/)
      const pid = Number(pidText)
      const parent = Number(parentText)
      if (!Number.isInteger(pid) || !Number.isInteger(parent)) continue
      const list = children.get(parent) ?? []
      list.push(pid)
      children.set(parent, list)
    }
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

export function listeningTcp(pids: number[]): string[] {
  const wanted = new Set(pids)

  if (platform() === 'win32') {
    const output = execFileSync('netstat', ['-ano', '-p', 'TCP'], { encoding: 'utf8' })
    return output.split(/\r?\n/).filter((line) => {
      if (!/LISTENING/i.test(line)) return false
      const parts = line.trim().split(/\s+/)
      const pid = Number(parts[parts.length - 1])
      return wanted.has(pid)
    })
  }

  let output = ''
  try {
    output = execFileSync('lsof', ['-nP', '-iTCP', '-sTCP:LISTEN'], { encoding: 'utf8' })
  } catch (error) {
    const failed = error as { status?: number; stdout?: string }
    if (failed.status === 1) return []
    throw error
  }

  return output.split('\n').filter((line) => {
    const pid = Number(line.trim().split(/\s+/)[1])
    return wanted.has(pid)
  })
}

export function killTree(pid: number): void {
  if (platform() === 'win32') {
    try {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
    } catch {
      // The process already exited.
    }
    return
  }

  for (const current of descendantPids(pid).reverse()) {
    try {
      process.kill(current, 'SIGTERM')
    } catch {
      // The process already exited.
    }
  }
}

export function waitForExit(proc: ChildProcess): Promise<void> {
  if (proc.exitCode !== null || proc.signalCode !== null) return Promise.resolve()
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (proc.pid) killTree(proc.pid)
      resolve()
    }, 5_000)
    proc.once('exit', () => {
      clearTimeout(timer)
      resolve()
    })
  })
}
