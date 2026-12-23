import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fixturesDir, locksDir } from './paths.ts'

export type LockRole = 'pack' | 'label' | 'reference' | 'face' | 'hair' | 'wardrobe' | 'style'

export type BriefLock = {
  role: LockRole
  filename: string
}

export type Brief = {
  id: string
  topic: string
  patternNote?: string
  product: { name: string; productType: string; hairCare: boolean }
  character: { name: string }
  style: { name: string }
  locks: BriefLock[]
}

export type LoadedLock = BriefLock & {
  path: string
  bytes: Buffer
  mediaType: string
}

const LOCK_ROLES: readonly LockRole[] = ['pack', 'label', 'reference', 'face', 'hair', 'wardrobe', 'style']

export function listBriefFiles(directory = fixturesDir): string[] {
  return readdirSync(directory)
    .filter((name) => /^\d{2}-.+\.json$/.test(name))
    .sort()
}

export function readBrief(idOrFile: string, directory = fixturesDir): Brief {
  const filename = idOrFile.endsWith('.json') ? idOrFile : `${idOrFile}.json`
  const brief = JSON.parse(readFileSync(join(directory, filename), 'utf8')) as Brief
  if (!brief.id || !brief.topic || !brief.product || !brief.character || !brief.style || !Array.isArray(brief.locks)) {
    throw new Error(`Brief ${filename} is missing required fields.`)
  }
  for (const lock of brief.locks) {
    if (!LOCK_ROLES.includes(lock.role)) {
      throw new Error(`Brief ${brief.id} has unknown lock role ${lock.role}.`)
    }
  }
  if (!brief.locks.some((lock) => lock.role === 'pack')) {
    throw new Error(`Brief ${brief.id} has no product pack lock.`)
  }
  return brief
}

export function mediaTypeFor(filename: string): string {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  return 'image/jpeg'
}

export function loadLockImages(brief: Brief, directory = locksDir): LoadedLock[] {
  const loaded: LoadedLock[] = []
  for (const lock of brief.locks) {
    const path = join(directory, lock.filename)
    if (!existsSync(path)) {
      throw new Error(`Lock image ${lock.filename} is missing from the ignored lock directory.`)
    }
    loaded.push({
      ...lock,
      path,
      bytes: readFileSync(path),
      mediaType: mediaTypeFor(lock.filename),
    })
  }
  return loaded
}
