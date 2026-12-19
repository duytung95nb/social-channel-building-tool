import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const root = join(import.meta.dirname, '../..')

it('packs a source archive that omits spikes, env files, and lock images', () => {
  const directory = mkdtempSync(join(tmpdir(), 'carousel-studio-source-'))
  const archive = join(directory, 'source.tar.gz')
  try {
    execFileSync('node', ['scripts/package-source.mjs', archive], { cwd: root })
    const listing = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' })
    const entries = listing.split(/\r?\n/).filter((line) => line.length > 0)
    expect(entries).toContain('package.json')
    expect(entries).toContain('src/main/index.ts')
    expect(entries.some((entry) => entry === 'spikes' || entry.startsWith('spikes/'))).toBe(false)
    expect(entries.some((entry) => entry === '.env' || entry.startsWith('.env.'))).toBe(false)
    expect(entries.some((entry) => entry.endsWith('.pem'))).toBe(false)
    expect(entries.some((entry) => entry.includes('/locks/') || entry.endsWith('/locks'))).toBe(false)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})
