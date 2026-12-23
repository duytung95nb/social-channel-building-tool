import sharp from 'sharp'
import {
  FALLBACK_HEIGHT,
  FALLBACK_WIDTH,
  JPEG_QUALITY,
  OUTPUT_HEIGHT,
  OUTPUT_WIDTH,
} from './paths.ts'

export type ResizedJpeg = {
  bytes: Buffer
  width: number
  height: number
  sourceWidth: number
  sourceHeight: number
  cropped: boolean
}

function isNineSixteen(width: number, height: number): boolean {
  return width * 16 === height * 9
}

export async function toSlideJpeg(input: Buffer): Promise<ResizedJpeg> {
  const image = sharp(input, { failOn: 'none' })
  const metadata = await image.metadata()
  const sourceWidth = metadata.width ?? 0
  const sourceHeight = metadata.height ?? 0
  if (sourceWidth < 1 || sourceHeight < 1) {
    throw new Error('Render image has no readable dimensions.')
  }

  let pipeline = sharp(input, { failOn: 'none' })
  let cropped = false

  if (!isNineSixteen(sourceWidth, sourceHeight)) {
    const targetRatio = 9 / 16
    const sourceRatio = sourceWidth / sourceHeight
    if (sourceRatio > targetRatio) {
      const cropWidth = Math.round(sourceHeight * targetRatio)
      const left = Math.max(0, Math.floor((sourceWidth - cropWidth) / 2))
      pipeline = pipeline.extract({
        left,
        top: 0,
        width: Math.min(cropWidth, sourceWidth - left),
        height: sourceHeight,
      })
    } else {
      const cropHeight = Math.round(sourceWidth / targetRatio)
      const top = Math.max(0, Math.floor((sourceHeight - cropHeight) / 2))
      pipeline = pipeline.extract({
        left: 0,
        top,
        width: sourceWidth,
        height: Math.min(cropHeight, sourceHeight - top),
      })
    }
    cropped = true
  }

  const bytes = await pipeline
    .resize(OUTPUT_WIDTH, OUTPUT_HEIGHT, { fit: 'fill' })
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toBuffer()

  const output = await sharp(bytes).metadata()
  if (output.format !== 'jpeg' || output.width !== OUTPUT_WIDTH || output.height !== OUTPUT_HEIGHT) {
    throw new Error('Downscale did not produce a 1080x1920 JPEG.')
  }

  return {
    bytes,
    width: OUTPUT_WIDTH,
    height: OUTPUT_HEIGHT,
    sourceWidth,
    sourceHeight,
    cropped,
  }
}

export function isFallbackPortrait(width: number, height: number): boolean {
  return width === FALLBACK_WIDTH && height === FALLBACK_HEIGHT
}
