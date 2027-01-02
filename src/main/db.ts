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

    const afterV3 = database.prepare('SELECT version FROM schema_version').get() as
      | { version: number }
      | undefined
    const versionAfterV3 = afterV3?.version ?? 0
    if (versionAfterV3 < 4) {
      database
        .prepare(
          `
        CREATE TABLE products (
          id TEXT PRIMARY KEY,
          createdBy TEXT NOT NULL,
          name TEXT NOT NULL,
          productType TEXT NOT NULL,
          lock TEXT NOT NULL,
          archived INTEGER NOT NULL,
          revision INTEGER NOT NULL,
          updatedAt TEXT NOT NULL,
          updatedBy TEXT NOT NULL
        )
      `,
        )
        .run()
      database
        .prepare(
          `
        CREATE TABLE characters (
          id TEXT PRIMARY KEY,
          createdBy TEXT NOT NULL,
          name TEXT NOT NULL,
          face TEXT NOT NULL,
          hair TEXT NOT NULL,
          wardrobe TEXT NOT NULL,
          archived INTEGER NOT NULL,
          revision INTEGER NOT NULL,
          updatedAt TEXT NOT NULL,
          updatedBy TEXT NOT NULL
        )
      `,
        )
        .run()
      database
        .prepare(
          `
        CREATE TABLE styles (
          id TEXT PRIMARY KEY,
          createdBy TEXT NOT NULL,
          name TEXT NOT NULL,
          description TEXT NOT NULL,
          referenceImages TEXT NOT NULL,
          archived INTEGER NOT NULL,
          revision INTEGER NOT NULL,
          kind TEXT NOT NULL,
          post TEXT,
          criteria TEXT,
          promptSections TEXT,
          topic TEXT,
          updatedAt TEXT NOT NULL,
          updatedBy TEXT NOT NULL
        )
      `,
        )
        .run()
      database
        .prepare(
          `
        CREATE TABLE recordRevisions (
          recordType TEXT NOT NULL,
          recordId TEXT NOT NULL,
          revision INTEGER NOT NULL,
          savedBy TEXT NOT NULL,
          savedAt TEXT NOT NULL,
          changes TEXT NOT NULL,
          PRIMARY KEY (recordType, recordId, revision)
        )
      `,
        )
        .run()
      database
        .prepare('CREATE INDEX idx_recordRevisions_recordId_revision ON recordRevisions(recordId, revision)')
        .run()
      if (versionAfterV3 === 0) {
        database.prepare('INSERT INTO schema_version (version) VALUES (4)').run()
      } else {
        database.prepare('UPDATE schema_version SET version = 4').run()
      }
    }

    const afterV4 = database.prepare('SELECT version FROM schema_version').get() as
      | { version: number }
      | undefined
    const versionAfterV4 = afterV4?.version ?? 0
    if (versionAfterV4 < 5) {
      database
        .prepare(
          `
        CREATE TABLE jobs (
          id TEXT PRIMARY KEY,
          ownerId TEXT NOT NULL,
          format TEXT NOT NULL,
          state TEXT NOT NULL,
          version INTEGER NOT NULL,
          idempotencyKey TEXT NOT NULL,
          acceptedAt TEXT,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL,
          brief TEXT NOT NULL,
          snapshot TEXT NOT NULL,
          billing TEXT NOT NULL,
          promptTemplateVersion TEXT NOT NULL,
          models TEXT NOT NULL,
          script TEXT NOT NULL,
          slides TEXT NOT NULL,
          runs TEXT NOT NULL,
          actions TEXT NOT NULL,
          output TEXT NOT NULL
        )
      `,
        )
        .run()
      database
        .prepare('CREATE INDEX idx_jobs_ownerId_state_updatedAt ON jobs(ownerId, state, updatedAt)')
        .run()
      database
        .prepare(
          'CREATE UNIQUE INDEX idx_jobs_ownerId_idempotencyKey ON jobs(ownerId, idempotencyKey)',
        )
        .run()
      if (versionAfterV4 === 0) {
        database.prepare('INSERT INTO schema_version (version) VALUES (5)').run()
      } else {
        database.prepare('UPDATE schema_version SET version = 5').run()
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
