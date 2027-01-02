import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  chmodSync,
  existsSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { platform } from 'node:os'
import { join } from 'node:path'
import { app, safeStorage } from 'electron'
import { t } from '../shared/i18n'
import type {
  CredentialProvider,
  CredentialResult,
  DeleteCredentialParams,
  SetCredentialParams,
} from '../shared/operations'
import { getDb } from './db'
import { logError } from './logger'

const CREDENTIALS_FILE = 'credentials.enc'
const PROVIDERS: CredentialProvider[] = ['anthropic', 'openai']

type EncryptedStore = Partial<Record<CredentialProvider, string>>

type CredentialRow = {
  provider: CredentialProvider
  last4: string
  fingerprint: string
  verifiedAt: string | null
  status: string
}

export type VerifyOutcome =
  | { ok: true }
  | { ok: false; httpStatus: number; invalid: boolean }

type VerifyFn = (provider: CredentialProvider, key: string) => Promise<VerifyOutcome>

let verifyOverride: VerifyFn | null = null

export function setCredentialVerifierForTests(fn: VerifyFn | null): void {
  verifyOverride = fn
}

export function credentialsPath(userDataPath = app.getPath('userData')): string {
  return join(userDataPath, CREDENTIALS_FILE)
}

function isProvider(value: unknown): value is CredentialProvider {
  return value === 'anthropic' || value === 'openai'
}

function publicResult(
  row: CredentialRow | undefined,
  message?: string,
): CredentialResult {
  if (!row) {
    return {
      configured: false,
      last4: null,
      verifiedAt: null,
      status: null,
      ...(message ? { message } : {}),
    }
  }
  return {
    configured: true,
    last4: row.last4,
    verifiedAt: row.verifiedAt,
    status: row.status === 'valid' || row.status === 'invalid' ? row.status : 'invalid',
    ...(message ? { message } : {}),
  }
}

function readRow(provider: CredentialProvider): CredentialRow | undefined {
  return getDb()
    .prepare(
      'SELECT provider, last4, fingerprint, verifiedAt, status FROM credentials WHERE provider = ?',
    )
    .get(provider) as CredentialRow | undefined
}

function fingerprintFor(key: string): string {
  return createHash('sha256').update(key, 'utf8').digest('hex')
}

function last4For(key: string): string {
  return key.slice(-4)
}

function readStore(): EncryptedStore {
  const path = credentialsPath()
  if (!existsSync(path)) return {}
  const raw = readFileSync(path)
  const parsed = JSON.parse(raw.toString('utf8')) as unknown
  if (!parsed || typeof parsed !== 'object') return {}
  const store: EncryptedStore = {}
  for (const provider of PROVIDERS) {
    const value = (parsed as Record<string, unknown>)[provider]
    if (typeof value === 'string' && value.length > 0) store[provider] = value
  }
  return store
}

function restrictOwnerOnly(path: string): void {
  if (platform() === 'win32') {
    const account = execFileSync('whoami', { encoding: 'utf8', windowsHide: true }).trim()
    execFileSync('icacls', [path, '/grant:r', `${account}:(F)`], {
      encoding: 'utf8',
      windowsHide: true,
    })
    execFileSync('icacls', [path, '/inheritance:r'], { encoding: 'utf8', windowsHide: true })
    return
  }
  chmodSync(path, 0o600)
}

function writeStore(store: EncryptedStore): void {
  const path = credentialsPath()
  const remaining = PROVIDERS.filter((provider) => store[provider])
  if (remaining.length === 0) {
    if (existsSync(path)) unlinkSync(path)
    return
  }
  const payload: EncryptedStore = {}
  for (const provider of remaining) payload[provider] = store[provider]
  const temporary = `${path}.tmp`
  writeFileSync(temporary, JSON.stringify(payload), { encoding: 'utf8', mode: 0o600 })
  restrictOwnerOnly(temporary)
  renameSync(temporary, path)
  restrictOwnerOnly(path)
}

function encryptionUnavailable(provider: CredentialProvider): CredentialResult {
  const message = t('errors.encryption_unavailable')
  logError({
    phase: 'credential',
    component: 'safeStorage',
    provider,
    message,
  })
  return publicResult(readRow(provider), message)
}

function refuse(provider: CredentialProvider, message: string, httpStatus?: number): CredentialResult {
  logError({
    phase: 'credential',
    component: 'setCredential',
    provider,
    message,
    ...(httpStatus !== undefined ? { httpStatus } : {}),
  })
  return publicResult(readRow(provider), message)
}

async function verifyWithProvider(
  provider: CredentialProvider,
  key: string,
): Promise<VerifyOutcome> {
  if (verifyOverride) return verifyOverride(provider, key)
  if (process.env.CAROUSEL_STUDIO_FAKE_PROVIDER === '1') {
    if (key.includes('invalid-401')) return { ok: false, httpStatus: 401, invalid: true }
    return { ok: true }
  }

  const request =
    provider === 'anthropic'
      ? {
          url: 'https://api.anthropic.com/v1/models',
          headers: {
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
          },
        }
      : {
          url: 'https://api.openai.com/v1/models',
          headers: {
            Authorization: `Bearer ${key}`,
          },
        }

  try {
    const response = await fetch(request.url, { method: 'GET', headers: request.headers })
    if (response.ok) return { ok: true }
    return {
      ok: false,
      httpStatus: response.status,
      invalid: response.status === 401,
    }
  } catch {
    return { ok: false, httpStatus: 0, invalid: false }
  }
}

export function readCredential(provider: unknown): CredentialResult {
  if (!isProvider(provider)) {
    return {
      configured: false,
      last4: null,
      verifiedAt: null,
      status: null,
      message: t('errors.credential_provider'),
    }
  }
  return publicResult(readRow(provider))
}

export function bothCredentialsValid(): boolean {
  return PROVIDERS.every((provider) => {
    const row = readRow(provider)
    return Boolean(row && row.status === 'valid')
  })
}

export async function setCredential(params: SetCredentialParams): Promise<CredentialResult> {
  const provider = params.provider
  if (!isProvider(provider)) {
    return {
      configured: false,
      last4: null,
      verifiedAt: null,
      status: null,
      message: t('errors.credential_provider'),
    }
  }

  const key = typeof params.key === 'string' ? params.key.trim() : ''
  if (!key) return refuse(provider, t('errors.credential_required'))

  if (!safeStorage.isEncryptionAvailable()) return encryptionUnavailable(provider)

  const verified = await verifyWithProvider(provider, key)
  if (!verified.ok && !verified.invalid) {
    return refuse(provider, t('errors.credential_verify_failed'), verified.httpStatus || undefined)
  }

  let encrypted: Buffer
  try {
    encrypted = safeStorage.encryptString(key)
  } catch {
    return encryptionUnavailable(provider)
  }

  const store = readStore()
  store[provider] = encrypted.toString('base64')
  writeStore(store)

  const verifiedAt = new Date().toISOString()
  const status = verified.ok ? 'valid' : 'invalid'
  getDb()
    .prepare(
      `INSERT INTO credentials (provider, last4, fingerprint, verifiedAt, status)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(provider) DO UPDATE SET
         last4 = excluded.last4,
         fingerprint = excluded.fingerprint,
         verifiedAt = excluded.verifiedAt,
         status = excluded.status`,
    )
    .run(provider, last4For(key), fingerprintFor(key), verifiedAt, status)

  if (!verified.ok) {
    logError({
      phase: 'credential',
      component: 'setCredential',
      provider,
      httpStatus: 401,
      message: t('errors.credential_invalid'),
    })
  }

  return publicResult(readRow(provider), verified.ok ? undefined : t('errors.credential_invalid'))
}

export function deleteCredential(provider: unknown): CredentialResult {
  if (!isProvider(provider)) {
    return {
      configured: false,
      last4: null,
      verifiedAt: null,
      status: null,
      message: t('errors.credential_provider'),
    }
  }

  const store = readStore()
  delete store[provider]
  writeStore(store)
  getDb().prepare('DELETE FROM credentials WHERE provider = ?').run(provider)
  return publicResult(undefined)
}

export async function setCredentialFromArgs(args: unknown[]): Promise<CredentialResult> {
  const params = args[0]
  if (!params || typeof params !== 'object') {
    return {
      configured: false,
      last4: null,
      verifiedAt: null,
      status: null,
      message: t('errors.credential_required'),
    }
  }
  const record = params as Partial<SetCredentialParams>
  return setCredential({
    provider: record.provider as CredentialProvider,
    key: typeof record.key === 'string' ? record.key : '',
  })
}

export function readCredentialFromArgs(args: unknown[]): CredentialResult {
  const params = args[0]
  const provider =
    params && typeof params === 'object' && 'provider' in params
      ? (params as { provider?: unknown }).provider
      : undefined
  return readCredential(provider)
}

export function deleteCredentialFromArgs(args: unknown[]): CredentialResult {
  const params = args[0] as DeleteCredentialParams | undefined
  const provider =
    params && typeof params === 'object' && 'provider' in params ? params.provider : undefined
  return deleteCredential(provider)
}
