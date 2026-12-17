import { describe, it, expect } from 'vitest'
import { slugify } from '../../src/shared/slug'

describe('slugify', () => {
  it('converts Vietnamese input with diacritics to ASCII', () => {
    expect(slugify('Tiếng Việt có dấu')).toBe('tieng-viet-co-dau')
    expect(slugify('Đường đi quá xa')).toBe('duong-di-qua-xa')
    expect(slugify('Học tiếng Anh thật vui')).toBe('hoc-tieng-anh-that-vui')
  })

  it('handles empty input', () => {
    expect(slugify('')).toBe('')
    // @ts-expect-error - testing null/undefined
    expect(slugify(null)).toBe('')
    // @ts-expect-error - testing null/undefined
    expect(slugify(undefined)).toBe('')
  })

  it('removes unsafe characters', () => {
    expect(slugify('hello/world?query=1#hash')).toBe('hello-world-query-1-hash')
    expect(slugify('file name (copy).txt')).toBe('file-name-copy-txt')
    expect(slugify('special!@#$%^&*()_+ characters')).toBe('special-characters')
  })

  it('collapses multiple hyphens', () => {
    expect(slugify('hello---world')).toBe('hello-world')
    expect(slugify('hello   world')).toBe('hello-world')
  })

  it('trims hyphens from ends', () => {
    expect(slugify('---hello---')).toBe('hello')
  })
})
