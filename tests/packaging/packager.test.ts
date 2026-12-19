import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '../..')
const packager = readFileSync(join(root, 'scripts/package-app.mjs'), 'utf8')

describe('package-app.mjs', () => {
  it('skips an Intel macOS packager request and exits 0', () => {
    const result = spawnSync(process.execPath, ['scripts/package-app.mjs', '--mac', 'dmg', '--x64'], {
      cwd: root,
      encoding: 'utf8',
    })
    expect(result.status).toBe(0)
    expect(`${result.stdout}${result.stderr}`).toContain('Intel macOS is not a Phase 1 target')
  })

  it('launches the local electron-builder CLI through node', () => {
    expect(packager).toContain("join(root, 'node_modules', 'electron-builder', 'cli.js')")
    expect(packager).toContain('process.execPath')
    expect(packager).not.toContain('npx.cmd')
  })

  it('requires an ad-hoc mac identity so Apple silicon bundles are sealed', () => {
    expect(packager).toContain('identity to "-"')
    expect(packager).not.toContain('identity null')
  })
})
