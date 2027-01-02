import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { platform, tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const encryptionAvailable = { value: true }

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(),
  },
  safeStorage: {
    isEncryptionAvailable: vi.fn(() => encryptionAvailable.value),
    encryptString: vi.fn((plain: string) => Buffer.from(`sealed:${plain.length}:${plain.slice(-4)}`)),
    decryptString: vi.fn(),
  },
}))

import { app, safeStorage } from 'electron'
import {
  credentialsPath,
  deleteCredential,
  readCredential,
  setCredential,
  setCredentialVerifierForTests,
} from '../../src/main/credentials'
import { closeDb, getDb } from '../../src/main/db'
import { keysReady, missingKeysBanner } from '../../src/shared/credentials-view'
import strings from '../../src/shared/locales/vi.json'

const anthropicSecret = 'fixture-us13-anthropic-secret-9f3a'
const openaiSecret = 'fixture-us13-openai-secret-7c2b'

function fileContainsSecret(path: string, secret: string): boolean {
  if (!existsSync(path)) return false
  return readFileSync(path).includes(secret)
}

function assertSecretAbsent(path: string, secret: string): void {
  expect(fileContainsSecret(path, secret), `plaintext fixture secret found in ${path}`).toBe(false)
}

function assertOwnerOnly(path: string): void {
  if (platform() === 'win32') {
    const acl = execFileSync('icacls', [path], { encoding: 'utf8' })
    const account = execFileSync('whoami', { encoding: 'utf8' }).trim()
    expect(acl.toLowerCase()).toContain(account.toLowerCase())
    expect(acl).not.toMatch(/Everyone/i)
    expect(acl).not.toMatch(/BUILTIN\\Users/i)
    expect(acl).not.toMatch(/Authenticated Users/i)
    return
  }
  expect(statSync(path).mode & 0o777).toBe(0o600)
}

describe('credential storage', () => {
  let tempDir: string

  beforeEach(() => {
    closeDb()
    encryptionAvailable.value = true
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-credentials-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
    vi.mocked(safeStorage.isEncryptionAvailable).mockImplementation(() => encryptionAvailable.value)
    setCredentialVerifierForTests(async (_provider, key) => {
      if (key.includes('invalid-401')) return { ok: false, httpStatus: 401, invalid: true }
      return { ok: true }
    })
  })

  afterEach(() => {
    setCredentialVerifierForTests(null)
    closeDb()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('refuses the write when encryption is unavailable', async () => {
    encryptionAvailable.value = false
    const result = await setCredential({ provider: 'anthropic', key: anthropicSecret })
    expect(result).toMatchObject({
      configured: false,
      last4: null,
      verifiedAt: null,
      status: null,
      message: strings.errors.encryption_unavailable,
    })
    expect(existsSync(credentialsPath(tempDir))).toBe(false)
    const count = getDb().prepare('SELECT COUNT(*) AS count FROM credentials').get() as {
      count: number
    }
    expect(count.count).toBe(0)
    const log = getDb()
      .prepare('SELECT phase, message FROM errorLogs ORDER BY id DESC LIMIT 1')
      .get() as { phase: string; message: string }
    expect(log.phase).toBe('credential')
    expect(log.message).toBe(strings.errors.encryption_unavailable)
    expect(JSON.stringify(log).includes(anthropicSecret)).toBe(false)
  })

  it('stores last4 metadata and keeps the fixture secret out of sqlite and credentials.enc', async () => {
    const stored = await setCredential({ provider: 'anthropic', key: `  ${anthropicSecret}  ` })
    expect(stored.configured).toBe(true)
    expect(stored.last4).toBe(anthropicSecret.slice(-4))
    expect(stored.status).toBe('valid')
    expect(stored.verifiedAt).toBeTruthy()
    expect(Object.keys(stored).sort()).toEqual(
      ['configured', 'last4', 'status', 'verifiedAt'].sort(),
    )

    const read = readCredential('anthropic')
    expect(read).toEqual({
      configured: true,
      last4: anthropicSecret.slice(-4),
      verifiedAt: stored.verifiedAt,
      status: 'valid',
    })

    const row = getDb()
      .prepare('SELECT last4, fingerprint, verifiedAt, status FROM credentials WHERE provider = ?')
      .get('anthropic') as {
      last4: string
      fingerprint: string
      verifiedAt: string
      status: string
    }
    expect(row.last4).toBe(anthropicSecret.slice(-4))
    expect(row.fingerprint).toBe(createHash('sha256').update(anthropicSecret, 'utf8').digest('hex'))
    expect(row.status).toBe('valid')

    const sqlitePath = join(tempDir, 'studio.sqlite')
    const encPath = credentialsPath(tempDir)
    expect(existsSync(encPath)).toBe(true)
    assertSecretAbsent(sqlitePath, anthropicSecret)
    assertSecretAbsent(encPath, anthropicSecret)
    assertOwnerOnly(encPath)
  })

  it('marks status invalid after a 401 and still keeps the secret off disk', async () => {
    const result = await setCredential({
      provider: 'openai',
      key: `${openaiSecret}-invalid-401`,
    })
    expect(result.configured).toBe(true)
    expect(result.status).toBe('invalid')
    expect(result.last4).toBe('-401')
    expect(result.message).toBe(strings.errors.credential_invalid)

    const read = readCredential('openai')
    expect(read.status).toBe('invalid')
    expect(read.configured).toBe(true)

    assertSecretAbsent(join(tempDir, 'studio.sqlite'), openaiSecret)
    assertSecretAbsent(credentialsPath(tempDir), `${openaiSecret}-invalid-401`)
  })

  it('deletes the blob and the metadata', async () => {
    await setCredential({ provider: 'anthropic', key: anthropicSecret })
    await setCredential({ provider: 'openai', key: openaiSecret })
    const removed = deleteCredential('anthropic')
    expect(removed).toEqual({
      configured: false,
      last4: null,
      verifiedAt: null,
      status: null,
    })
    expect(readCredential('anthropic').configured).toBe(false)
    expect(readCredential('openai').configured).toBe(true)
    const remaining = JSON.parse(readFileSync(credentialsPath(tempDir), 'utf8')) as Record<
      string,
      string
    >
    expect(remaining.anthropic).toBeUndefined()
    expect(typeof remaining.openai).toBe('string')

    deleteCredential('openai')
    expect(existsSync(credentialsPath(tempDir))).toBe(false)
    const count = getDb().prepare('SELECT COUNT(*) AS count FROM credentials').get() as {
      count: number
    }
    expect(count.count).toBe(0)
  })

  it('treats Brief mới as blocked until both keys are valid', async () => {
    const missingAnthropic = readCredential('anthropic')
    const missingOpenai = readCredential('openai')
    expect(missingKeysBanner(missingAnthropic, missingOpenai)).toBe(true)
    expect(keysReady(missingAnthropic, missingOpenai)).toBe(false)

    await setCredential({ provider: 'anthropic', key: anthropicSecret })
    await setCredential({ provider: 'openai', key: `${openaiSecret}-invalid-401` })
    expect(keysReady(readCredential('anthropic'), readCredential('openai'))).toBe(false)

    await setCredential({ provider: 'openai', key: openaiSecret })
    expect(keysReady(readCredential('anthropic'), readCredential('openai'))).toBe(true)
    expect(missingKeysBanner(readCredential('anthropic'), readCredential('openai'))).toBe(false)
  })
})
