import { it, expect, vi, describe, beforeEach, afterEach } from 'vitest'
import { join } from 'node:path'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import Database from 'better-sqlite3'

// Mock electron before importing db
vi.mock('electron', () => ({
  app: {
    getPath: vi.fn()
  }
}))

import { getDb, closeDb } from '../src/main/db'
import { app } from 'electron'

describe('Database', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-db-test-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
  })

  afterEach(() => {
    closeDb()
    if (tempDir && existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true, force: true })
    }
  })

  it('creates studio.sqlite and migrates to v5', () => {
    const db = getDb()
    const dbPath = join(tempDir, 'studio.sqlite')
    expect(existsSync(dbPath), 'database file should exist').toBe(true)

    // Check schema_version
    const version = db.prepare('SELECT version FROM schema_version').get() as { version: number }
    expect(version.version).toBe(5)

    // Check profile table exists and has correct columns
    const columns = db.prepare('PRAGMA table_info(profile)').all() as any[]
    const columnNames = columns.map((c) => c.name)
    expect(columnNames).toContain('id')
    expect(columnNames).toContain('displayName')
    expect(columnNames).toContain('outputFolder')
    expect(columnNames).toContain('defaultStyleId')
    expect(columnNames).toContain('modelConfig')
    expect(columnNames).toContain('createdAt')

    // Check errorLogs table exists
    const logColumns = db.prepare('PRAGMA table_info(errorLogs)').all() as any[]
    const logColumnNames = logColumns.map((c) => c.name)
    expect(logColumnNames).toContain('id')
    expect(logColumnNames).toContain('at')
    expect(logColumnNames).toContain('phase')
    expect(logColumnNames).toContain('component')
    expect(logColumnNames).toContain('message')

    const credentialColumns = db.prepare('PRAGMA table_info(credentials)').all() as { name: string }[]
    expect(credentialColumns.map((column) => column.name)).toEqual([
      'provider',
      'last4',
      'fingerprint',
      'verifiedAt',
      'status',
    ])

    const productColumns = db.prepare('PRAGMA table_info(products)').all() as { name: string }[]
    expect(productColumns.map((column) => column.name)).toEqual([
      'id',
      'createdBy',
      'name',
      'productType',
      'lock',
      'archived',
      'revision',
      'updatedAt',
      'updatedBy',
    ])
    const revisionColumns = db.prepare('PRAGMA table_info(recordRevisions)').all() as { name: string }[]
    expect(revisionColumns.map((column) => column.name)).toContain('revision')

    const jobColumns = db.prepare('PRAGMA table_info(jobs)').all() as { name: string }[]
    expect(jobColumns.map((column) => column.name)).toContain('ownerId')
    expect(jobColumns.map((column) => column.name)).toContain('idempotencyKey')
    expect(jobColumns.map((column) => column.name)).toContain('brief')
  })

  it('upgrades a version-1 database and keeps the profile row', () => {
    const dbPath = join(tempDir, 'studio.sqlite')
    const seed = new Database(dbPath)
    seed.exec(`
      CREATE TABLE schema_version (version INTEGER PRIMARY KEY);
      INSERT INTO schema_version (version) VALUES (1);
      CREATE TABLE profile (
        id TEXT PRIMARY KEY,
        displayName TEXT NOT NULL,
        outputFolder TEXT NOT NULL,
        defaultStyleId TEXT NOT NULL,
        modelConfig TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );
      INSERT INTO profile (id, displayName, outputFolder, defaultStyleId, modelConfig, createdAt)
      VALUES ('profile-1', 'Test User', '/tmp/output', 'style-1', '{}', '2026-12-17T00:00:00.000Z');
    `)
    seed.close()

    const db = getDb()
    const version = db.prepare('SELECT version FROM schema_version').get() as { version: number }
    expect(version.version).toBe(5)

    const profile = db.prepare('SELECT id FROM profile').get() as { id: string }
    expect(profile.id).toBe('profile-1')

    const columns = db.prepare('PRAGMA table_info(errorLogs)').all() as { name: string; notnull: number }[]
    expect(columns.map((column) => column.name)).toEqual([
      'id',
      'at',
      'phase',
      'component',
      'jobId',
      'runId',
      'attempt',
      'provider',
      'errorCode',
      'httpStatus',
      'providerRequestId',
      'message',
      'detail',
      'retryable',
    ])
    expect(columns.find((column) => column.name === 'retryable')?.notnull).toBe(0)

    closeDb()
    const reopened = getDb()
    const again = reopened.prepare('SELECT version FROM schema_version').get() as { version: number }
    expect(again.version).toBe(5)
  })

  it('does not reapply v2 migration on second open', () => {
    // First open
    const db1 = getDb()
    db1
      .prepare(
        'INSERT INTO profile (id, displayName, outputFolder, defaultStyleId, modelConfig, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run('test-id', 'Test User', '/tmp', 'style-1', '{}', new Date().toISOString())
    closeDb()

    // Second open
    const db2 = getDb()
    const count = db2.prepare('SELECT COUNT(*) as count FROM profile').get() as { count: number }
    expect(count.count).toBe(1)

    const version = db2.prepare('SELECT version FROM schema_version').get() as { version: number }
    expect(version.version).toBe(5)
  })

  it('upgrades a version-2 database and keeps the profile row', () => {
    const dbPath = join(tempDir, 'studio.sqlite')
    const seed = new Database(dbPath)
    seed.exec(`
      CREATE TABLE schema_version (version INTEGER PRIMARY KEY);
      INSERT INTO schema_version (version) VALUES (2);
      CREATE TABLE profile (
        id TEXT PRIMARY KEY,
        displayName TEXT NOT NULL,
        outputFolder TEXT NOT NULL,
        defaultStyleId TEXT NOT NULL,
        modelConfig TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );
      INSERT INTO profile (id, displayName, outputFolder, defaultStyleId, modelConfig, createdAt)
      VALUES ('profile-2', 'Test User', 'output/', '', '{}', '2026-12-17T00:00:00.000Z');
      CREATE TABLE errorLogs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        at TEXT NOT NULL,
        phase TEXT NOT NULL,
        component TEXT NOT NULL,
        jobId TEXT,
        runId TEXT,
        attempt INTEGER,
        provider TEXT,
        errorCode TEXT,
        httpStatus INTEGER,
        providerRequestId TEXT,
        message TEXT NOT NULL,
        detail TEXT,
        retryable INTEGER
      );
    `)
    seed.close()

    const db = getDb()
    const version = db.prepare('SELECT version FROM schema_version').get() as { version: number }
    expect(version.version).toBe(5)
    const profile = db.prepare('SELECT id FROM profile').get() as { id: string }
    expect(profile.id).toBe('profile-2')
    const columns = db.prepare('PRAGMA table_info(credentials)').all() as { name: string }[]
    expect(columns.map((column) => column.name)).toContain('fingerprint')
  })
})
