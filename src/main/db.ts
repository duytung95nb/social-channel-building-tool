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

    if (currentVersion < 1) {
      // US-34 will backup before a later migration only after DP-06 and OD-23 are SD entries.
      database.prepare(`
        CREATE TABLE profile (
          id TEXT PRIMARY KEY,
          displayName TEXT NOT NULL,
          outputFolder TEXT NOT NULL,
          defaultStyleId TEXT NOT NULL,
          modelConfig TEXT NOT NULL,
          createdAt TEXT NOT NULL
        )
      `).run()

      if (currentVersion === 0) {
        database.prepare('INSERT INTO schema_version (version) VALUES (1)').run()
      } else {
        database.prepare('UPDATE schema_version SET version = 1').run()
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
