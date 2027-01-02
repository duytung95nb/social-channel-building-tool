import { join } from 'node:path'
import { app } from 'electron'
import Database from 'better-sqlite3'

export interface Profile {
  id: string
  displayName: string
  outputFolder: string
  defaultStyleId: string
  modelConfig: string // JSON
  createdAt: string
}

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) {
    const userDataPath = app.getPath('userData')
    const dbPath = join(userDataPath, 'studio.sqlite')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    migrate(db)
  }
  return db
}

function migrate(database: Database.Database): void {
  database.transaction(() => {
    database.prepare(`
      CREATE TABLE IF NOT EXISTS schema_version (
        version INTEGER PRIMARY KEY
      )
    `).run()

    const row = database.prepare('SELECT version FROM schema_version').get() as { version: number } | undefined
    const currentVersion = row?.version ?? 0

    if (currentVersion < 2) {
      if (currentVersion < 1) {
        // US-34 will backup before a later migration only after DP-06 and OD-23 are SD entries.
        database
          .prepare(
            `
        CREATE TABLE profile (
          id TEXT PRIMARY KEY,
          displayName TEXT NOT NULL,
          outputFolder TEXT NOT NULL,
          defaultStyleId TEXT NOT NULL,
          modelConfig TEXT NOT NULL,
          createdAt TEXT NOT NULL
        )
      `,
          )
          .run()
      }

      database
        .prepare(
          `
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
          retryable INTEGER -- boolean
        )
      `,
        )
        .run()

      database.prepare('CREATE INDEX idx_errorLogs_at ON errorLogs(at)').run()
      database.prepare('CREATE INDEX idx_errorLogs_jobId_at ON errorLogs(jobId, at)').run()
      database.prepare('CREATE INDEX idx_errorLogs_phase_at ON errorLogs(phase, at)').run()

      if (currentVersion === 0) {
        database.prepare('INSERT INTO schema_version (version) VALUES (2)').run()
      } else {
        database.prepare('UPDATE schema_version SET version = 2').run()
      }
    }

    const afterV2 = database.prepare('SELECT version FROM schema_version').get() as
      | { version: number }
      | undefined
    const versionAfterV2 = afterV2?.version ?? 0
    if (versionAfterV2 < 3) {
      database
        .prepare(
          `
        CREATE TABLE credentials (
          provider TEXT PRIMARY KEY,
          last4 TEXT NOT NULL,
          fingerprint TEXT NOT NULL,
          verifiedAt TEXT,
          status TEXT NOT NULL
        )
      `,
        )
        .run()
      if (versionAfterV2 === 0) {
        database.prepare('INSERT INTO schema_version (version) VALUES (3)').run()
      } else {
        database.prepare('UPDATE schema_version SET version = 3').run()
      }
    }
  })()
}

export function closeDb(): void {
  if (db) {
    db.close()
    db = null
  }
}
