import { describe, expect, it } from 'vitest'
import {
  parseScriptJson,
  repairUserMessage,
  validateScript,
} from '../../spikes/ms0/script-json.ts'

function slide(index: number) {
  return {
    text: `Chữ slide ${index}`,
    visual: `Hình slide ${index}`,
    imagePrompt: `Prompt slide ${index}`,
  }
}

function scriptWith(count: number) {
  return {
    caption: 'Chú thích carousel',
    slides: Array.from({ length: count }, (_, index) => slide(index + 1)),
  }
}

describe('US-04 script JSON parse and 2–20 guard', () => {
  it('accepts structured JSON with caption and slides', () => {
    const parsed = parseScriptJson(JSON.stringify(scriptWith(3)))
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.script.caption).toBe('Chú thích carousel')
      expect(parsed.script.slides).toHaveLength(3)
      expect(parsed.script.slides[0]).toEqual(slide(1))
    }
  })

  it('reads JSON from a fenced reply', () => {
    const parsed = parseScriptJson(`\`\`\`json\n${JSON.stringify(scriptWith(2))}\n\`\`\``)
    expect(parsed.ok).toBe(true)
  })

  it('rejects a slide count below 2', () => {
    const parsed = validateScript(scriptWith(1))
    expect(parsed).toEqual({
      ok: false,
      error: 'Script JSON slide count 1 is outside the 2–20 guard.',
    })
  })

  it('rejects a slide count above 20', () => {
    const parsed = validateScript(scriptWith(21))
    expect(parsed.ok).toBe(false)
    if (!parsed.ok) expect(parsed.error).toContain('outside the 2–20 guard')
  })

  it('accepts the 2 and 20 slide bounds', () => {
    expect(validateScript(scriptWith(2)).ok).toBe(true)
    expect(validateScript(scriptWith(20)).ok).toBe(true)
  })

  it('rejects a slide that is missing imagePrompt', () => {
    const parsed = validateScript({
      caption: 'Chú thích',
      slides: [
        { text: 'Một', visual: 'Cảnh một', imagePrompt: 'Prompt một' },
        { text: 'Hai', visual: 'Cảnh hai' },
      ],
    })
    expect(parsed.ok).toBe(false)
    if (!parsed.ok) expect(parsed.error).toContain('imagePrompt')
  })

  it('puts the validator error on the single repair message', () => {
    const message = repairUserMessage('Script JSON slide count 1 is outside the 2–20 guard.')
    expect(message).toContain('Validation error: Script JSON slide count 1 is outside the 2–20 guard.')
    expect(message).toContain('caption')
    expect(message).toContain('imagePrompt')
  })
})
