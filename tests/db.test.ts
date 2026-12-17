import { it, expect, vi, describe, beforeEach, afterEach } from 'vitest'
import { join } from 'node:path'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'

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

  it('creates studio.sqlite and migrates to v1', () => {
    const db = getDb()
    const dbPath = join(tempDir, 'studio.sqlite')
    expect(existsSync(dbPath), 'database file should exist').toBe(true)

    // Check schema_version
    const version = db.prepare('SELECT version FROM schema_version').get() as { version: number }
    expect(version.version).toBe(1)

    // Check profile table exists and has correct columns
    const columns = db.prepare("PRAGMA table_info(profile)").all() as any[]
    const columnNames = columns.map(c => c.name)
    expect(columnNames).toContain('id')
    expect(columnNames).toContain('displayName')
    expect(columnNames).toContain('outputFolder')
    expect(columnNames).toContain('defaultStyleId')
    expect(columnNames).toContain('modelConfig')
    expect(columnNames).toContain('createdAt')
  })

  it('does not reapply v1 migration on second open', () => {
    // First open
    const db1 = getDb()
    db1.prepare("INSERT INTO profile (id, displayName, outputFolder, defaultStyleId, modelConfig, createdAt) VALUES (?, ?, ?, ?, ?, ?)").run(
      'test-id', 'Test User', '/tmp', 'style-1', '{}', new Date().toISOString()
    )
    closeDb()

    // Second open
    const db2 = getDb()
    const count = db2.prepare('SELECT COUNT(*) as count FROM profile').get() as { count: number }
    expect(count.count).toBe(1)
    
    const version = db2.prepare('SELECT version FROM schema_version').get() as { version: number }
    expect(version.version).toBe(1)
  })
})
