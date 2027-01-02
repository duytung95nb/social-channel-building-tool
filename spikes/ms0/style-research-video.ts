import sharp from 'sharp'

export const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp'] as const
export const VIDEO_EXTENSIONS = ['mp4', 'mov', 'webm'] as const

export type ImageMediaType = 'image/png' | 'image/jpeg' | 'image/webp'
export type VideoMediaType = 'video/mp4' | 'video/quicktime' | 'video/webm'

export type StillFrame = {
  filename: string
  mediaType: ImageMediaType
  bytes: Buffer
}

function extensionOf(filename: string): string {
  const trimmed = filename.trim().toLowerCase()
  const dot = trimmed.lastIndexOf('.')
  return dot >= 0 ? trimmed.slice(dot + 1) : ''
}

export function imageMediaTypeForFilename(filename: string): ImageMediaType | undefined {
  const ext = extensionOf(filename)
  if (ext === 'png') return 'image/png'
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg'
  if (ext === 'webp') return 'image/webp'
  return undefined
}

export function videoMediaTypeForFilename(filename: string): VideoMediaType | undefined {
  const ext = extensionOf(filename)
  if (ext === 'mp4') return 'video/mp4'
  if (ext === 'mov') return 'video/quicktime'
  if (ext === 'webm') return 'video/webm'
  return undefined
}

export function isImageFilename(filename: string): boolean {
  return imageMediaTypeForFilename(filename) !== undefined
}

export function isVideoFilename(filename: string): boolean {
  return videoMediaTypeForFilename(filename) !== undefined
}

function u16(value: number): Buffer {
  const bytes = Buffer.alloc(2)
  bytes.writeUInt16BE(value)
  return bytes
}

function u32(value: number): Buffer {
  const bytes = Buffer.alloc(4)
  bytes.writeUInt32BE(value)
  return bytes
}

function box(type: string, ...parts: Buffer[]): Buffer {
  const payload = Buffer.concat(parts)
  const header = Buffer.alloc(8)
  header.writeUInt32BE(8 + payload.length, 0)
  header.write(type, 4, 4, 'ascii')
  return Buffer.concat([header, payload])
}

function fullBox(type: string, version: number, flags: number, ...parts: Buffer[]): Buffer {
  const versionFlags = Buffer.alloc(4)
  versionFlags.writeUInt8(version, 0)
  versionFlags.writeUIntBE(flags, 1, 3)
  return box(type, versionFlags, ...parts)
}

const IDENTITY_MATRIX = Buffer.concat([
  u32(0x00010000),
  u32(0),
  u32(0),
  u32(0),
  u32(0x00010000),
  u32(0),
  u32(0),
  u32(0),
  u32(0x40000000),
])

async function jpegFrame(bytes: Buffer): Promise<{ bytes: Buffer; width: number; height: number }> {
  const image = sharp(bytes)
  const metadata = await image.metadata()
  const width = metadata.width ?? 0
  const height = metadata.height ?? 0
  if (width < 1 || height < 1) {
    throw new Error('Fixture video frame is missing width or height.')
  }
  const jpeg = metadata.format === 'jpeg' ? bytes : await image.jpeg().toBuffer()
  return { bytes: jpeg, width, height }
}

function visualSampleEntry(width: number, height: number): Buffer {
  const compressor = Buffer.alloc(32)
  compressor.writeUInt8(5)
  compressor.write('MJPEG', 1, 5, 'ascii')
  return box(
    'jpeg',
    Buffer.alloc(6),
    u16(1),
    u16(0),
    u16(0),
    Buffer.alloc(12),
    u16(width),
    u16(height),
    u32(0x00480000),
    u32(0x00480000),
    u32(0),
    u16(1),
    compressor,
    u16(0x0018),
    u16(0xffff),
  )
}

export async function muxMjpegVideo(
  frames: Buffer[],
  container: 'mp4' | 'mov' = 'mp4',
): Promise<Buffer> {
  if (frames.length === 0) {
    throw new Error('A fixture video needs at least one still frame.')
  }
  const jpegFrames: Array<{ bytes: Buffer; width: number; height: number }> = []
  for (const frame of frames) {
    jpegFrames.push(await jpegFrame(frame))
  }
  const width = jpegFrames[0]!.width
  const height = jpegFrames[0]!.height
  const timescale = 1000
  const sampleDelta = 1000
  const duration = jpegFrames.length * sampleDelta
  const mdatPayload = Buffer.concat(jpegFrames.map((frame) => frame.bytes))

  const brand = container === 'mov' ? 'qt  ' : 'isom'
  const compatible = container === 'mov' ? ['qt  '] : ['isom', 'iso2', 'mp41']
  const ftyp = box(
    'ftyp',
    Buffer.from(brand, 'ascii'),
    u32(0x200),
    ...compatible.map((item) => Buffer.from(item, 'ascii')),
  )

  const buildMoov = (chunkOffset: number): Buffer => {
    const mvhd = fullBox(
      'mvhd',
      0,
      0,
      u32(0),
      u32(0),
      u32(timescale),
      u32(duration),
      u32(0x00010000),
      u16(0x0100),
      Buffer.alloc(10),
      IDENTITY_MATRIX,
      Buffer.alloc(24),
      u32(2),
    )
    const tkhd = fullBox(
      'tkhd',
      0,
      7,
      u32(0),
      u32(0),
      u32(1),
      u32(0),
      u32(duration),
      Buffer.alloc(8),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      IDENTITY_MATRIX,
      u32(width << 16),
      u32(height << 16),
    )
    const mdhd = fullBox(
      'mdhd',
      0,
      0,
      u32(0),
      u32(0),
      u32(timescale),
      u32(duration),
      u16(0x55c4),
      u16(0),
    )
    const hdlr = fullBox(
      'hdlr',
      0,
      0,
      u32(0),
      Buffer.from('vide', 'ascii'),
      Buffer.alloc(12),
      Buffer.from('VideoHandler\0', 'ascii'),
    )
    const vmhd = fullBox('vmhd', 0, 1, u16(0), u16(0), u16(0), u16(0))
    const dref = fullBox('dref', 0, 0, u32(1), fullBox('url ', 0, 1))
    const stsd = fullBox('stsd', 0, 0, u32(1), visualSampleEntry(width, height))
    const stts = fullBox('stts', 0, 0, u32(1), u32(jpegFrames.length), u32(sampleDelta))
    const stsc = fullBox('stsc', 0, 0, u32(1), u32(1), u32(jpegFrames.length), u32(1))
    const stsz = fullBox(
      'stsz',
      0,
      0,
      u32(0),
      u32(jpegFrames.length),
      ...jpegFrames.map((frame) => u32(frame.bytes.length)),
    )
    const stco = fullBox('stco', 0, 0, u32(1), u32(chunkOffset))
    const stbl = box('stbl', stsd, stts, stsc, stsz, stco)
    const minf = box('minf', vmhd, box('dinf', dref), stbl)
    const mdia = box('mdia', mdhd, hdlr, minf)
    const trak = box('trak', tkhd, mdia)
    return box('moov', mvhd, trak)
  }

  const moovForSize = buildMoov(0)
  const chunkOffset = ftyp.length + moovForSize.length + 8
  const moov = buildMoov(chunkOffset)
  return Buffer.concat([ftyp, moov, box('mdat', mdatPayload)])
}

type Box = {
  type: string
  payloadStart: number
  payloadEnd: number
}

function readBoxes(bytes: Buffer, start = 0, end = bytes.length): Box[] {
  const boxes: Box[] = []
  let offset = start
  while (offset + 8 <= end) {
    let size = bytes.readUInt32BE(offset)
    const type = bytes.toString('ascii', offset + 4, offset + 8)
    let header = 8
    if (size === 1) {
      if (offset + 16 > end) break
      size = Number(bytes.readBigUInt64BE(offset + 8))
      header = 16
    } else if (size === 0) {
      size = end - offset
    }
    if (size < header || offset + size > end) break
    boxes.push({
      type,
      payloadStart: offset + header,
      payloadEnd: offset + size,
    })
    offset += size
  }
  return boxes
}

function extractJpegFrames(payload: Buffer): Buffer[] {
  const frames: Buffer[] = []
  let index = 0
  while (index < payload.length - 1) {
    if (payload[index] === 0xff && payload[index + 1] === 0xd8) {
      let cursor = index + 2
      let found = false
      while (cursor < payload.length - 1) {
        if (payload[cursor] === 0xff && payload[cursor + 1] === 0xd9) {
          frames.push(Buffer.from(payload.subarray(index, cursor + 2)))
          index = cursor + 2
          found = true
          break
        }
        cursor += 1
      }
      if (!found) break
    } else {
      index += 1
    }
  }
  return frames
}

function mdatPayload(bytes: Buffer): Buffer | undefined {
  for (const item of readBoxes(bytes)) {
    if (item.type === 'mdat') {
      return bytes.subarray(item.payloadStart, item.payloadEnd)
    }
  }
  return undefined
}

export function takeStillFramesFromVideo(options: {
  filename: string
  bytes: Buffer
}): StillFrame[] {
  if (!isVideoFilename(options.filename)) {
    throw new Error(`Still frames need a local mp4, mov, or webm clip, not ${options.filename}.`)
  }
  const payload = mdatPayload(options.bytes) ?? options.bytes
  const jpegs = extractJpegFrames(payload)
  if (jpegs.length === 0) {
    throw new Error(`Could not take still frames from ${options.filename}.`)
  }
  const stem = options.filename.replace(/\.[^.]+$/, '')
  return jpegs.map((bytes, index) => ({
    filename: `${stem}-still-${String(index + 1).padStart(2, '0')}.jpg`,
    mediaType: 'image/jpeg',
    bytes,
  }))
}
