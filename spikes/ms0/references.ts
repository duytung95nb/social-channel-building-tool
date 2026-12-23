import type { LoadedLock } from './brief.ts'
import { MAX_REFERENCES } from './paths.ts'

const PRODUCT_ROLES = new Set(['pack', 'label', 'reference'])
const CHARACTER_ROLES = new Set(['face', 'hair', 'wardrobe'])

export type ReferenceSelection =
  | { ok: true; references: LoadedLock[] }
  | { ok: false; error: string }

function priority(role: string): number {
  if (PRODUCT_ROLES.has(role)) return 0
  if (CHARACTER_ROLES.has(role)) return 1
  return 2
}

export function selectReferences(locks: LoadedLock[], limit = MAX_REFERENCES): ReferenceSelection {
  const pack = locks.find((lock) => lock.role === 'pack')
  if (!pack) {
    return { ok: false, error: 'Brief rejected: the primary product pack lock is missing.' }
  }

  const ranked = [...locks].sort((left, right) => {
    const byPriority = priority(left.role) - priority(right.role)
    if (byPriority !== 0) return byPriority
    return locks.indexOf(left) - locks.indexOf(right)
  })

  if (ranked.length <= limit) {
    return { ok: true, references: ranked }
  }

  const selected = ranked.slice(0, limit)
  if (!selected.some((lock) => lock.role === 'pack')) {
    return {
      ok: false,
      error: 'Brief rejected: the primary product pack lock cannot be included within the 16-reference limit.',
    }
  }
  return { ok: true, references: selected }
}
