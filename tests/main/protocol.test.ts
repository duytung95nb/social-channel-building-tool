import { describe, it, expect } from 'vitest'
import { resolveStudioPath } from '../../src/main/protocol-helper'
import { sep } from 'node:path'

describe('resolveStudioPath', () => {
  const userData = '/user/data'

  it('resolves valid paths within root', () => {
    expect(resolveStudioPath(userData, 'file.txt')).toBe(`${userData}${sep}file.txt`)
    expect(resolveStudioPath(userData, 'dir/file.txt')).toBe(`${userData}${sep}dir${sep}file.txt`)
    expect(resolveStudioPath(userData, '/file.txt')).toBe(`${userData}${sep}file.txt`)
  })

  it('rejects traversal outside root', () => {
    expect(resolveStudioPath(userData, '../outside.txt')).toBe(null)
    expect(resolveStudioPath(userData, '../../outside.txt')).toBe(null)
    expect(resolveStudioPath(userData, 'dir/../../outside.txt')).toBe(null)
    expect(resolveStudioPath(userData, '/../../outside.txt')).toBe(null)
  })

  it('pins all paths to the root', () => {
    expect(resolveStudioPath(userData, '/etc/passwd')).toBe(`${userData}${sep}etc${sep}passwd`)
  })

  it('allows the root itself', () => {
    expect(resolveStudioPath(userData, '')).toBe(userData)
    expect(resolveStudioPath(userData, '/')).toBe(userData)
  })
})
