import { randomUUID } from 'node:crypto'
import { t } from '../shared/i18n'
import { OUTPUT_FOLDER, type ProfileSummary } from '../shared/operations'
import { getDb } from './db'
import { defaultModelConfig } from './model-config'

type ProfileRow = {
  id: string
  displayName: string
  outputFolder: string
  createdAt: string
}

export type CreateProfileResult =
  | { ok: true; profile: ProfileSummary }
  | { ok: false; message: string }

function toSummary(row: ProfileRow): ProfileSummary {
  return {
    id: row.id,
    displayName: row.displayName,
    outputFolder: row.outputFolder,
    createdAt: row.createdAt,
  }
}

export function getProfile(): ProfileSummary | null {
  const row = getDb()
    .prepare('SELECT id, displayName, outputFolder, createdAt FROM profile LIMIT 1')
    .get() as ProfileRow | undefined
  return row ? toSummary(row) : null
}

export function createProfile(displayName: string): CreateProfileResult {
  const database = getDb()
  return database.transaction(() => {
    const existing = database
      .prepare('SELECT id, displayName, outputFolder, createdAt FROM profile LIMIT 1')
      .get() as ProfileRow | undefined
    if (existing) return { ok: true as const, profile: toSummary(existing) }

    const name = displayName.trim()
    if (!name) return { ok: false as const, message: t('firstLaunch.nameRequired') }

    const profile: ProfileSummary = {
      id: randomUUID(),
      displayName: name,
      outputFolder: OUTPUT_FOLDER,
      createdAt: new Date().toISOString(),
    }
    // defaultStyleId stays empty until US-15. modelConfig starts from the US-06 versioned defaults.
    database
      .prepare(
        `INSERT INTO profile (id, displayName, outputFolder, defaultStyleId, modelConfig, createdAt)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        profile.id,
        profile.displayName,
        profile.outputFolder,
        '',
        JSON.stringify(defaultModelConfig()),
        profile.createdAt,
      )
    return { ok: true as const, profile }
  })()
}
