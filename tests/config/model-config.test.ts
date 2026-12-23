import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '../..')
const promptPath = join(root, 'prompts/carousel/script.vi.md')
const configPath = join(root, 'config/model-config.v1.json')

describe('US-03 prompt template and model config', () => {
  it('keeps a versioned SD-21 model config a job can snapshot', () => {
    const config = JSON.parse(readFileSync(configPath, 'utf8')) as {
      version: string
      script: string
      rewritePrompts: string
      image: string
      imageQuality: string
    }

    expect(config.version).toBe('v1')
    expect(config.script).toBe('claude-sonnet-5-5')
    expect(config.rewritePrompts).toBe('claude-sonnet-5-5')
    expect(config.image).toBe('gpt-image-2.6-sunburst')
    expect(config.imageQuality).toBe('high')
    expect(Object.keys(config).sort()).toEqual(
      ['image', 'imageQuality', 'rewritePrompts', 'script', 'version'].sort(),
    )
  })

  it('keeps prompt template v1 as a Vietnamese product instruction, not a JSON schema', () => {
    expect(existsSync(promptPath)).toBe(true)
    // Windows checkouts may convert the committed LF file to CRLF.
    const prompt = readFileSync(promptPath, 'utf8').replaceAll('\r\n', '\n')

    expect(prompt).toMatch(/^---\npromptTemplateVersion: v1\n---\n/)
    expect(prompt).toContain('kể chuyện về chủ đề')
    expect(prompt).toContain('nội dung và hình ảnh của từng slide')
    expect(prompt).toContain('prompt tạo ảnh chi tiết cho từng slide')
    expect(prompt).toContain('nhân vật và phong cách hình ảnh nhất quán')
    expect(prompt).toContain('chú thích phía dưới')
    expect(prompt).toContain('mép phải')
    expect(prompt).not.toMatch(/\b(2|20)\s*slide/)
    expect(prompt).not.toContain('"caption"')
    expect(prompt).not.toContain('imagePrompt')
    expect(prompt).not.toContain('slides[]')
  })
})
