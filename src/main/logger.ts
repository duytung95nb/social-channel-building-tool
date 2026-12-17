import { join } from 'node:path'
import { appendFileSync, mkdirSync, existsSync } from 'node:fs'
import { app } from 'electron'
import { getDb } from './db'
import { sanitize } from '../shared/sanitizer'

export interface LogEntry {
  timestamp: string
  phase: string
  component: string
  jobId?: string
  runId?: string
  attempt?: number
  provider?: string
  errorCode?: string
  httpStatus?: number
  providerRequestId?: string
  message: string
  detail?: any
  retryable?: boolean
}

function retryableFlag(value: boolean | undefined): number | null {
  if (value === undefined) return null
  return value ? 1 : 0
}

export function logError(entry: Omit<LogEntry, 'timestamp'>): void {
  const timestamp = new Date().toISOString()
  const message = typeof entry.message === 'string' ? entry.message : String(entry.message ?? '')
  const sanitizedEntry = sanitize({
    ...entry,
    timestamp,
    message,
  }) as LogEntry

  // 1. Write to SQLite
  try {
    const db = getDb()
    db.prepare(
      `
      INSERT INTO errorLogs (
        at, phase, component, jobId, runId, attempt, 
        provider, errorCode, httpStatus, providerRequestId, 
        message, detail, retryable
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    ).run(
      sanitizedEntry.timestamp,
      sanitizedEntry.phase,
      sanitizedEntry.component,
      sanitizedEntry.jobId ?? null,
      sanitizedEntry.runId ?? null,
      sanitizedEntry.attempt ?? null,
      sanitizedEntry.provider ?? null,
      sanitizedEntry.errorCode ?? null,
      sanitizedEntry.httpStatus ?? null,
      sanitizedEntry.providerRequestId ?? null,
      sanitizedEntry.message,
      sanitizedEntry.detail ? JSON.stringify(sanitizedEntry.detail) : null,
      retryableFlag(sanitizedEntry.retryable),
    )
  } catch (err) {
    console.error('Failed to write to errorLogs table', err)
  }

  // 2. Write to JSONL
  try {
    const userDataPath = app.getPath('userData')
    const logsDir = join(userDataPath, 'logs')
    if (!existsSync(logsDir)) {
      mkdirSync(logsDir, { recursive: true })
    }

    const date = timestamp.split('T')[0]
    const logPath = join(logsDir, `studio-${date}.jsonl`)
    appendFileSync(logPath, JSON.stringify(sanitizedEntry) + '\n')
  } catch (err) {
    console.error('Failed to write to JSONL log file', err)
  }
}
