import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '../..')
const workflow = readFileSync(join(root, '.github/workflows/unsigned-installers.yml'), 'utf8')

describe('unsigned installer workflow', () => {
  it('builds the three DP-02 unsigned targets and drafts a public release', () => {
    expect(workflow).toContain('macos-15')
    expect(workflow).toContain('windows-latest')
    expect(workflow).toContain('windows-11-arm')
    expect(workflow).toContain('node scripts/package-app.mjs --mac dmg --arm64')
    expect(workflow).toContain('node scripts/package-app.mjs --win nsis --x64')
    expect(workflow).toContain('node scripts/package-app.mjs --win nsis --arm64')
    expect(workflow).toContain('--draft')
    expect(workflow).toContain('CSC_IDENTITY_AUTO_DISCOVERY')
    expect(workflow).toContain('scripts/package-source.mjs')
    expect(workflow).not.toMatch(/--mac[^\n]*--x64/)
    expect(workflow).not.toContain('notarize: true')
    expect(workflow).not.toContain('CSC_LINK')
  })

  it('does not put a token into the installer build', () => {
    const builder = readFileSync(join(root, 'electron-builder.yml'), 'utf8')
    const packager = readFileSync(join(root, 'scripts/package-app.mjs'), 'utf8')
    expect(builder).not.toMatch(/ghp_|github_pat_|GH_TOKEN|GITHUB_TOKEN/)
    expect(packager).not.toMatch(/ghp_|github_pat_/)
    expect(packager).toContain("delete env.CSC_LINK")
  })
})
