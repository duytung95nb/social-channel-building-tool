/**
 * Removes API keys, authorization header values, and image bytes from a log
 * value before it is written. Binary values are redacted whole so a Buffer is
 * not walked into numeric keys. Named image and encoded-image fields are
 * redacted at any length. Other strings lose data-image URLs and long base64 runs.
 */
const IMAGE_FORMAT_KEY = /^(?:jpe?g|png|webp|gif|heic|avif|bmp|tiff?)$/i

/** Free-text cutoff. Named image fields have no minimum length. */
const MIN_ENCODED_IMAGE_CHARS = 256

export function sanitize(input: unknown): unknown {
  const bytes = binaryByteLength(input)
  if (bytes !== null) return `[REDACTED ${bytes} bytes]`

  if (typeof input === 'string') return sanitizeString(input)

  if (Array.isArray(input)) return input.map((item) => sanitize(item))

  if (input !== null && typeof input === 'object') {
    const serialized = serializedBufferBytes(input)
    if (serialized !== null) return `[REDACTED ${serialized} bytes]`

    const sanitized: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(input)) {
      if (key.toLowerCase() === 'authorization') {
        sanitized[key] = '[REDACTED]'
        continue
      }

      if (typeof value === 'string' && isImageByteKey(key)) {
        sanitized[key] = `[REDACTED ${value.length} bytes]`
        continue
      }

      sanitized[key] = sanitize(value)
    }
    return sanitized
  }

  return input
}

function binaryByteLength(value: unknown): number | null {
  if (value instanceof ArrayBuffer) return value.byteLength
  if (ArrayBuffer.isView(value)) return value.byteLength
  return null
}

function serializedBufferBytes(value: object): number | null {
  if (!('type' in value) || !('data' in value)) return null
  const record = value as { type: unknown; data: unknown }
  if (record.type !== 'Buffer' || !Array.isArray(record.data)) return null
  const bytes = record.data.every(
    (item) => typeof item === 'number' && Number.isInteger(item) && item >= 0 && item <= 255,
  )
  return bytes ? record.data.length : null
}

function isImageByteKey(key: string): boolean {
  const compact = key.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (IMAGE_FORMAT_KEY.test(compact)) return true
  if (compact.includes('base64') || compact.includes('b64')) return true
  if (compact.includes('binary') || compact.includes('buffer')) return true
  if (compact.endsWith('bytes') || compact.endsWith('byte')) return true
  return compact === 'image' || compact === 'images' || compact === 'img'
}

function sanitizeString(str: string): string {
  return str
    .replace(/data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+/gi, '[REDACTED IMAGE]')
    .replace(
      /authorization\s*[:=]\s*(?:bearer\s+)?(?:"[^"]*"|'[^']*'|\S+)/gi,
      'Authorization: [REDACTED]',
    )
    .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]')
    .replace(/sk-[a-zA-Z0-9.\-_]{20,}/g, '[REDACTED KEY]')
    .replace(
      new RegExp(`[A-Za-z0-9+/]{${MIN_ENCODED_IMAGE_CHARS},}={0,2}`, 'g'),
      '[REDACTED IMAGE]',
    )
}
