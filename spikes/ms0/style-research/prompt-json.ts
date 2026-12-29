import {
  DEFAULT_STYLE_CRITERIA,
  MAX_CRITERION_WORDS,
  MIN_CRITERION_WORDS,
} from './constants.ts'

export type StylePromptSection = {
  criterion: string
  text: string
  wordCount: number
}

export type StylePrompt = {
  sections: StylePromptSection[]
}

export type StylePromptValidation =
  | { ok: true; prompt: StylePrompt }
  | { ok: false; error: string }

export const STYLE_PROMPT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['sections'],
  properties: {
    sections: {
      type: 'array',
      minItems: DEFAULT_STYLE_CRITERIA.length,
      maxItems: DEFAULT_STYLE_CRITERIA.length,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['criterion', 'text'],
        properties: {
          criterion: { type: 'string', minLength: 1 },
          text: { type: 'string', minLength: 1 },
        },
      },
    },
  },
} as const

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (trimmed.length === 0) return 0
  return trimmed.split(/\s+/).filter((word) => word.length > 0).length
}

export function extractJsonText(raw: string): string {
  const trimmed = raw.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced) return fenced[1].trim()
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1)
  return trimmed
}

export function parseStylePromptJson(
  raw: string,
  criteria: readonly string[] = DEFAULT_STYLE_CRITERIA,
): StylePromptValidation {
  let parsed: unknown
  try {
    parsed = JSON.parse(extractJsonText(raw))
  } catch {
    return { ok: false, error: 'Style prompt reply is not valid JSON.' }
  }
  return validateStylePrompt(parsed, criteria)
}

export function validateStylePrompt(
  value: unknown,
  criteria: readonly string[] = DEFAULT_STYLE_CRITERIA,
): StylePromptValidation {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'Style prompt JSON must be an object with sections.' }
  }
  const record = value as Record<string, unknown>
  if (!Array.isArray(record.sections)) {
    return { ok: false, error: 'Style prompt JSON sections must be an array.' }
  }
  if (record.sections.length !== criteria.length) {
    return {
      ok: false,
      error: `Style prompt JSON must contain ${criteria.length} criterion sections.`,
    }
  }

  const sections: StylePromptSection[] = []
  for (const [index, section] of record.sections.entries()) {
    if (section === null || typeof section !== 'object' || Array.isArray(section)) {
      return { ok: false, error: `Section ${index + 1} must be an object.` }
    }
    const item = section as Record<string, unknown>
    if (typeof item.criterion !== 'string' || item.criterion.trim().length === 0) {
      return { ok: false, error: `Section ${index + 1} criterion must be a non-empty string.` }
    }
    if (item.criterion !== criteria[index]) {
      return {
        ok: false,
        error: `Section ${index + 1} criterion must be ${criteria[index]}.`,
      }
    }
    if (typeof item.text !== 'string' || item.text.trim().length === 0) {
      return { ok: false, error: `Section ${index + 1} text must be a non-empty string.` }
    }
    const wordCount = countWords(item.text)
    if (wordCount < MIN_CRITERION_WORDS || wordCount > MAX_CRITERION_WORDS) {
      return {
        ok: false,
        error: `Section ${criteria[index]} word count ${wordCount} is outside the 200–300 guard.`,
      }
    }
    sections.push({
      criterion: item.criterion,
      text: item.text,
      wordCount,
    })
  }
  return { ok: true, prompt: { sections } }
}

export function repairStylePromptMessage(validationError: string): string {
  return [
    'The previous reply failed validation.',
    `Validation error: ${validationError}`,
    'Return only structured JSON with sections[].',
    'Each section has criterion and text.',
    `Use these criteria in this order: ${DEFAULT_STYLE_CRITERIA.join('; ')}.`,
    'Each criterion text must be 200 to 300 words inclusive.',
  ].join('\n')
}

export function wordsOfLength(count: number, seed = 'style'): string {
  return Array.from({ length: count }, (_, index) => `${seed}${index + 1}`).join(' ')
}
