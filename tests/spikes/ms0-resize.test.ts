import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { isFallbackPortrait, toSlideJpeg } from '../../spikes/ms0/resize.ts'

async function solidJpeg(width: number, height: number, color: { r: number; g: number; b: number }) {
  return sharp({
    create: { width, height, channels: 3, background: color },
  })
    .jpeg({ quality: 90 })
    .toBuffer()
}

describe('US-04 resize to 1080x1920 JPEG', () => {
  it('downscales a 1152x2048 fixture to a 1080x1920 JPEG', async () => {
    const source = await solidJpeg(1152, 2048, { r: 200, g: 40, b: 40 })
    const fixtureDir = mkdtempSync(join(tmpdir(), 'us04-resize-'))
    const fixturePath = join(fixtureDir, 'render-1152x2048.jpg')
    writeFileSync(fixturePath, source)

    const resized = await toSlideJpeg(source)
    const metadata = await sharp(resized.bytes).metadata()

    expect(resized.sourceWidth).toBe(1152)
    expect(resized.sourceHeight).toBe(2048)
    expect(resized.cropped).toBe(false)
    expect(resized.width).toBe(1080)
    expect(resized.height).toBe(1920)
    expect(metadata.format).toBe('jpeg')
    expect(metadata.width).toBe(1080)
    expect(metadata.height).toBe(1920)
    expect(resized.bytes.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]))
  })

  it('center-crops a 1024x1536 fallback to 9:16 before the 1080x1920 JPEG', async () => {
    const source = await solidJpeg(1024, 1536, { r: 20, g: 80, b: 180 })
    expect(isFallbackPortrait(1024, 1536)).toBe(true)

    const resized = await toSlideJpeg(source)
    const metadata = await sharp(resized.bytes).metadata()

    expect(resized.cropped).toBe(true)
    expect(metadata.format).toBe('jpeg')
    expect(metadata.width).toBe(1080)
    expect(metadata.height).toBe(1920)
  })
})
