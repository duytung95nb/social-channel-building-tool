import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { arch, platform } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const root = join(import.meta.dirname, '../..')
const packagedApp = join(root, 'dist/mac-arm64/Carousel Studio.app')

it.skipIf(platform() !== 'darwin' || arch() !== 'arm64' || !existsSync(packagedApp))(
  'ad-hoc seals the local mac arm64 package so codesign can verify the bundle',
  () => {
    const display = spawnSync('codesign', ['-dv', '--verbose=4', packagedApp], {
      encoding: 'utf8',
    })
    const displayText = `${display.stdout}${display.stderr}`
    expect(display.status).toBe(0)
    expect(displayText).toContain('Identifier=app.carouselstudio.desktop')
    expect(displayText).toMatch(/Signature=adhoc/)
    expect(displayText).not.toContain('Sealed Resources=none')
    expect(displayText).not.toContain('Info.plist=not bound')

    const verify = spawnSync('codesign', ['--verify', '--deep', '--strict', '--verbose=2', packagedApp], {
      encoding: 'utf8',
    })
    expect(`${verify.stdout}${verify.stderr}`).not.toContain(
      'code has no resources but signature indicates they must be present',
    )
    expect(verify.status).toBe(0)
  },
)
