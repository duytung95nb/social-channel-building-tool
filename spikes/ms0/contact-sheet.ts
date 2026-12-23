import sharp from 'sharp'

export async function buildContactSheet(slides: Buffer[]): Promise<Buffer> {
  if (slides.length === 0) {
    throw new Error('Contact sheet needs at least one slide.')
  }
  const thumbWidth = 270
  const thumbHeight = 480
  const columns = Math.min(4, slides.length)
  const rows = Math.ceil(slides.length / columns)
  const composites = await Promise.all(
    slides.map(async (slide, index) => ({
      input: await sharp(slide).resize(thumbWidth, thumbHeight, { fit: 'fill' }).jpeg().toBuffer(),
      left: (index % columns) * thumbWidth,
      top: Math.floor(index / columns) * thumbHeight,
    })),
  )
  return sharp({
    create: {
      width: columns * thumbWidth,
      height: rows * thumbHeight,
      channels: 3,
      background: { r: 18, g: 18, b: 18 },
    },
  })
    .composite(composites)
    .jpeg({ quality: 80 })
    .toBuffer()
}

export function slideFilename(index: number): string {
  return `${String(index).padStart(2, '0')}.jpg`
}
