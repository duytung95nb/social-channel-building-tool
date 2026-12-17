import { describe, it, expect } from 'vitest'
import { sanitize } from '../../src/shared/sanitizer'

describe('sanitizer', () => {
  it('redacts API keys', () => {
    const key = 'sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789'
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
