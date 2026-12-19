import { describe, it, expect } from 'vitest'
import { join, resolve } from 'node:path'
import { resolveStudioPath } from '../../src/main/protocol-helper'

describe('resolveStudioPath', () => {
  const userData = resolve('/user/data')

  it('resolves valid paths within root', () => {
    expect(resolveStudioPath(userData, 'file.txt')).toBe(join(userData, 'file.txt'))
    expect(resolveStudioPath(userData, 'dir/file.txt')).toBe(join(userData, 'dir', 'file.txt'))
    expect(resolveStudioPath(userData, '/file.txt')).toBe(join(userData, 'file.txt'))
  })

  it('rejects traversal outside root', () => {
    expect(resolveStudioPath(userData, '../outside.txt')).toBe(null)
    expect(resolveStudioPath(userData, '../../outside.txt')).toBe(null)
    expect(resolveStudioPath(userData, 'dir/../../outside.txt')).toBe(null)
    expect(resolveStudioPath(userData, '/../../outside.txt')).toBe(null)
  })

  it('pins all paths to the root', () => {
    expect(resolveStudioPath(userData, '/etc/passwd')).toBe(join(userData, 'etc', 'passwd'))
  })

  it('allows the root itself', () => {
    expect(resolveStudioPath(userData, '')).toBe(userData)
    expect(resolveStudioPath(userData, '/')).toBe(userData)
  })
})
