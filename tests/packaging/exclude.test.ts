import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  electronBuilderExcludeGlobs,
  pathIsExcluded,
  readExcludePatterns,
} from '../../packaging/exclude'

const root = join(import.meta.dirname, '../..')

describe('packager exclude list', () => {
  const patterns = readExcludePatterns(root)

  it('reads the US-02 exclude list', () => {
    expect(patterns).toEqual(['spikes/', '.env', '.env.*', '*.pem'])
  })

  it('excludes spikes, env files, pem files, and lock images', () => {
    expect(pathIsExcluded('spikes/README.md', patterns)).toBe(true)
    expect(pathIsExcluded('spikes/locks/hero.png', patterns)).toBe(true)
    expect(pathIsExcluded('.env', patterns)).toBe(true)
    expect(pathIsExcluded('.env.local', patterns)).toBe(true)
    expect(pathIsExcluded('certs/studio.pem', patterns)).toBe(true)
    expect(pathIsExcluded('src/main/index.ts', patterns)).toBe(false)
    expect(pathIsExcluded('package.json', patterns)).toBe(false)
  })

  it('feeds those patterns to electron-builder.yml', () => {
    const config = readFileSync(join(root, 'electron-builder.yml'), 'utf8')
    for (const glob of electronBuilderExcludeGlobs(patterns)) {
      expect(config).toContain(glob)
    }
    expect(config).toContain('appId: app.carouselstudio.desktop')
    expect(config).toContain('identity: "-"')
    expect(config).not.toContain('identity: null')
    expect(config).toContain('notarize: false')
    expect(config).toContain('sign: false')
    const macSection = config.slice(config.indexOf('\nmac:'), config.indexOf('\ndmg:'))
    expect(macSection).toContain('target: dmg')
    expect(macSection).toMatch(/arch:\s*\n\s*- arm64/)
    expect(macSection).not.toContain('- x64')
  })
})
