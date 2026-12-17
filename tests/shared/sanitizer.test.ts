import { describe, it, expect } from 'vitest'
import { sanitize } from '../../src/shared/sanitizer'

describe('sanitizer', () => {
  it('redacts API keys', () => {
    const key = 'sk-dummy-key-for-testing-purposes'
    const input = `Error: invalid key ${key}`
    expect(sanitize(input)).toBe('Error: invalid key [REDACTED KEY]')
  })

  it('redacts Authorization headers in objects', () => {
    const input = {
      headers: {
        Authorization: 'Bearer some-token',
        'Content-Type': 'application/json',
      },
    }
    const result = sanitize(input) as typeof input
    expect(result.headers.Authorization).toBe('[REDACTED]')
    expect(result.headers['Content-Type']).toBe('application/json')
  })

  it('redacts Bearer tokens in strings', () => {
    const input = 'Sending request with Bearer abc-123-def'
    expect(sanitize(input)).toBe('Sending request with Bearer [REDACTED]')
  })

  it('redacts large binary-like fields', () => {
    const largeData = 'a'.repeat(2048)
    const input = {
      imageBytes: largeData,
      smallField: 'hello',
    }
    const result = sanitize(input) as any
    expect(result.imageBytes).toBe('[REDACTED 2048 bytes]')
    expect(result.smallField).toBe('hello')
  })

  it('redacts encoded image fields of any length, including short and non-base64 values', () => {
    const b64 = 'B'.repeat(1024)
    const imageBytes = `pix ${'C'.repeat(496)}`
    const jpeg = `not-base64 ${'#'.repeat(4989)}`
    const png = 'abcd'
    const kept = 'a'.repeat(100)
    const result = sanitize({
      b64_json: b64,
      imageBytes,
      jpeg,
      png,
      metadata: kept,
      content: 'hello',
      caption: kept,
    }) as Record<string, string>

    expect(result.b64_json).toBe('[REDACTED 1024 bytes]')
    expect(result.imageBytes).toBe(`[REDACTED ${imageBytes.length} bytes]`)
    expect(result.jpeg).toBe(`[REDACTED ${jpeg.length} bytes]`)
    expect(result.png).toBe('[REDACTED 4 bytes]')
    expect(result.metadata).toBe(kept)
    expect(result.content).toBe('hello')
    expect(result.caption).toBe(kept)
    expect(JSON.stringify(result)).not.toContain(b64)
    expect(JSON.stringify(result)).not.toContain(jpeg)
  })

  it('redacts image bytes embedded in a message', () => {
    const payload = 'E'.repeat(500)
    const result = sanitize(`render failed ${payload}`) as string
    expect(result).toBe('render failed [REDACTED IMAGE]')
    expect(result).not.toContain(payload)
  })

  it('redacts authorization values, image data URLs, encoded image fields, and buffers', () => {
    const token = 'raw-token-value'
    const secret = 'sk-dummy-key-for-testing-purposes'
    const image = 'A'.repeat(2048)
    const encoded = 'B'.repeat(1500)
    const input = {
      message: `Authorization: ${token} ${secret} data:image/png;base64,${image}`,
      b64_json: encoded,
      image: Buffer.alloc(8, 9),
    }

    const result = sanitize(input) as {
      message: string
      b64_json: string
      image: string
    }
    const packed = JSON.stringify(result)

    expect(packed).not.toContain(token)
    expect(packed).not.toContain(secret)
    expect(packed).not.toContain('data:image/png;base64')
    expect(packed).not.toContain(image)
    expect(packed).not.toContain(encoded)
    expect(packed).not.toContain('"0":9')
    expect(result.message).toContain('Authorization: [REDACTED]')
    expect(result.message).toContain('[REDACTED KEY]')
    expect(result.message).toContain('[REDACTED IMAGE]')
    expect(result.b64_json).toBe('[REDACTED 1500 bytes]')
    expect(result.image).toBe('[REDACTED 8 bytes]')
  })

  it('handles nested objects and arrays', () => {
    const input = {
      errors: [
        { message: 'API key sk-1234567890123456789012 is invalid', code: 401 },
        { detail: { auth: 'Bearer secret' } },
      ],
    }
    const result = sanitize(input) as any
    expect(result.errors[0].message).toBe('API key [REDACTED KEY] is invalid')
    expect(result.errors[1].detail.auth).toBe('Bearer [REDACTED]')
  })
})
