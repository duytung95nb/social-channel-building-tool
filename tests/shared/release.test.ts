import { describe, expect, it } from 'vitest'
import {
  isPublishedSourceUrl,
  releaseTagForVersion,
  sourceArchiveName,
  sourceUrlForVersion,
} from '../../src/shared/release'

describe('published source URL', () => {
  it('builds the public release source link for the running version', () => {
    expect(releaseTagForVersion('0.0.0')).toBe('v0.0.0')
    expect(sourceArchiveName('0.0.0')).toBe('carousel-studio-0.0.0-source.tar.gz')
    expect(sourceUrlForVersion('0.0.0')).toBe(
      'https://github.com/duytung95nb/social-channel-building-tool/releases/download/v0.0.0/carousel-studio-0.0.0-source.tar.gz',
    )
  })

  it('accepts only the public GitHub source download URL', () => {
    expect(isPublishedSourceUrl(sourceUrlForVersion('0.0.0'))).toBe(true)
    expect(isPublishedSourceUrl('https://example.com/source.tar.gz')).toBe(false)
    expect(isPublishedSourceUrl('http://github.com/duytung95nb/social-channel-building-tool/releases/download/v0.0.0/x')).toBe(
      false,
    )
  })
})
