import { readdirSync, readFileSync, rmSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(),
  },
}))

import { app } from 'electron'
import { closeDb, getDb } from '../../src/main/db'
import { logError } from '../../src/main/logger'

const token = 'raw-token-value'
const secret = 'sk-dummy-key-for-testing-purposes'
const image = 'A'.repeat(2048)
const encoded = 'B'.repeat(1024)
const imageBytes = `pix ${'C'.repeat(496)}`
const jpeg = `not-base64 ${'#'.repeat(4989)}`

describe('logError', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-log-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
  })

  afterEach(() => {
    closeDb()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('keeps a thrown error secret and image bytes out of both sinks', () => {
    let failure: Error | undefined
    try {
      throw new Error(`Authorization: ${token} ${secret} data:image/png;base64,${image}`)
    } catch (error) {
      failure = error as Error
    }
    if (!failure) throw new Error('expected the fixture error to be thrown')

    logError({
      phase: 'render',
      component: `slide ${secret}`,
      jobId: secret,
      errorCode: `Authorization: ${token}`,
      providerRequestId: `data:image/png;base64,${image}`,
      message: failure.message,
      detail: {
        stack: failure.stack,
        b64_json: encoded,
        imageBytes,
        jpeg,
        image: Buffer.alloc(8, 9),
      },
    })

    const row = getDb()
      .prepare(
        'SELECT component, jobId, errorCode, providerRequestId, message, detail, retryable FROM errorLogs',
      )
      .get() as {
      component: string
      jobId: string
      errorCode: string
      providerRequestId: string
      message: string
      detail: string
      retryable: number | null
    }
    const files = readdirSync(join(tempDir, 'logs'))
    expect(files).toHaveLength(1)
    expect(files[0]).toMatch(/^studio-\d{4}-\d{2}-\d{2}\.jsonl$/)
    const jsonl = readFileSync(join(tempDir, 'logs', files[0]), 'utf8')
    const lines = jsonl.split('\n').filter((line) => line.length > 0)
    expect(lines).toHaveLength(1)

    const packed = JSON.stringify(row) + jsonl
    expect(packed).not.toContain(token)
    expect(packed).not.toContain(secret)
    expect(packed).not.toContain('data:image/png;base64')
    expect(packed).not.toContain(image)
    expect(packed).not.toContain(encoded)
    expect(packed).not.toContain(imageBytes)
    expect(packed).not.toContain(jpeg)
    expect(packed).not.toContain('"0":9')
    expect(packed).not.toContain('[9,9,9,9,9,9,9,9]')

    expect(row.retryable).toBeNull()
    expect(row.component).toBe('slide [REDACTED KEY]')
    expect(row.jobId).toBe('[REDACTED KEY]')
    expect(row.errorCode).toBe('Authorization: [REDACTED]')
    expect(row.providerRequestId).toBe('[REDACTED IMAGE]')
    expect(row.message).toContain('Authorization: [REDACTED]')
    expect(row.message).toContain('[REDACTED KEY]')
    expect(row.message).toContain('[REDACTED IMAGE]')

    const detail = JSON.parse(row.detail) as {
      b64_json: string
      imageBytes: string
      jpeg: string
      image: string
      stack: string
    }
    expect(detail.b64_json).toBe('[REDACTED 1024 bytes]')
    expect(detail.imageBytes).toBe(`[REDACTED ${imageBytes.length} bytes]`)
    expect(detail.jpeg).toBe(`[REDACTED ${jpeg.length} bytes]`)
    expect(detail.image).toBe('[REDACTED 8 bytes]')
    expect(detail.stack).not.toContain(secret)

    const parsed = JSON.parse(lines[0]) as { timestamp: string; message: string; detail: { image: string } }
    const date = files[0].slice('studio-'.length, -'.jsonl'.length)
    expect(parsed.timestamp.startsWith(date)).toBe(true)
    expect(parsed.message).toBe(row.message)
    expect(parsed.detail.image).toBe('[REDACTED 8 bytes]')
  })

  it('stores omitted retryable as null and a boolean as 0 or 1', () => {
    logError({ phase: 'startup', component: 'main', message: 'omitted' })
    logError({ phase: 'startup', component: 'main', message: 'no', retryable: false })
    logError({ phase: 'startup', component: 'main', message: 'yes', retryable: true })

    const rows = getDb().prepare('SELECT message, retryable FROM errorLogs ORDER BY id').all()
    expect(rows).toEqual([
      { message: 'omitted', retryable: null },
      { message: 'no', retryable: 0 },
      { message: 'yes', retryable: 1 },
    ])
  })
})
