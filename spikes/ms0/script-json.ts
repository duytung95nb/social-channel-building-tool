import { MAX_SLIDES, MIN_SLIDES } from './paths.ts'

export type ScriptSlide = {
  text: string
  visual: string
  imagePrompt: string
}

export type CarouselScript = {
  caption: string
  slides: ScriptSlide[]
}

export type ScriptValidation =
  | { ok: true; script: CarouselScript }
  | { ok: false; error: string }

export const SCRIPT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['caption', 'slides'],
  properties: {
    caption: { type: 'string', minLength: 1 },
    slides: {
      type: 'array',
      minItems: MIN_SLIDES,
      maxItems: MAX_SLIDES,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['text', 'visual', 'imagePrompt'],
        properties: {
          text: { type: 'string', minLength: 1 },
          visual: { type: 'string', minLength: 1 },
          imagePrompt: { type: 'string', minLength: 1 },
        },
      },
    },
  },
} as const

export function extractJsonText(raw: string): string {
  const trimmed = raw.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced) return fenced[1].trim()
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1)
  return trimmed
}

export function parseScriptJson(raw: string): ScriptValidation {
  let parsed: unknown
  try {
    parsed = JSON.parse(extractJsonText(raw))
  } catch {
    return { ok: false, error: 'Script reply is not valid JSON.' }
  }
  return validateScript(parsed)
}

export function validateScript(value: unknown): ScriptValidation {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'Script JSON must be an object with caption and slides.' }
  }
  const record = value as Record<string, unknown>
  if (typeof record.caption !== 'string' || record.caption.trim().length === 0) {
    return { ok: false, error: 'Script JSON caption must be a non-empty string.' }
  }
  if (!Array.isArray(record.slides)) {
    return { ok: false, error: 'Script JSON slides must be an array.' }
  }
  if (record.slides.length < MIN_SLIDES || record.slides.length > MAX_SLIDES) {
    return {
      ok: false,
      error: `Script JSON slide count ${record.slides.length} is outside the 2–20 guard.`,
    }
  }
  const slides: ScriptSlide[] = []
  for (const [index, slide] of record.slides.entries()) {
    if (slide === null || typeof slide !== 'object' || Array.isArray(slide)) {
      return { ok: false, error: `Slide ${index + 1} must be an object.` }
    }
    const item = slide as Record<string, unknown>
    if (typeof item.text !== 'string' || item.text.trim().length === 0) {
      return { ok: false, error: `Slide ${index + 1} text must be a non-empty string.` }
    }
    if (typeof item.visual !== 'string' || item.visual.trim().length === 0) {
      return { ok: false, error: `Slide ${index + 1} visual must be a non-empty string.` }
    }
    if (typeof item.imagePrompt !== 'string' || item.imagePrompt.trim().length === 0) {
      return { ok: false, error: `Slide ${index + 1} imagePrompt must be a non-empty string.` }
    }
    slides.push({
      text: item.text,
      visual: item.visual,
      imagePrompt: item.imagePrompt,
    })
  }
  return { ok: true, script: { caption: record.caption, slides } }
}

export function repairUserMessage(validationError: string): string {
  return [
    'The previous reply failed validation.',
    `Validation error: ${validationError}`,
    'Return only structured JSON with caption and slides[]. Each slide has text, visual, and imagePrompt.',
    'Use between 2 and 20 slides.',
  ].join('\n')
}
