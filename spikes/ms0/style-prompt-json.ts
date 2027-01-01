export const STYLE_PROMPT_MODEL = 'claude-haiku-5-5'
export const MIN_CRITERION_WORDS = 200
export const MAX_CRITERION_WORDS = 300

export const DEFAULT_CRITERIA = [
  {
    name: 'Camera & POV',
    explanation:
      'How the post is shot and whose viewpoint the viewer occupies. Cover framing and crop, camera height and distance, whether the camera is locked off or moving, and whether the shot is first-person, over-the-shoulder, third-person, or product-only. On a carousel, describe this per slide and across the set. On a clip, describe it shot by shot. The SOP already treats camera angle as an input the operator prepares (“Góc quay”).',
  },
  {
    name: 'Human & behavior',
    explanation:
      'Who appears on screen and how they act. Cover presence or absence of a person, face, hair, wardrobe, expression, gaze, gesture, pace of movement, and the everyday actions they perform. Note whether the performance reads as casual, instructional, or staged. A product-only post still records that no person appears.',
  },
  {
    name: 'Scene & physics',
    explanation:
      'The setting and the physical world of the post. Cover location, props, light in the space, and how objects and bodies behave: contact, weight, placement, pour, fall, hold, and whether the scene stays physically believable or is stylized. The SOP already treats setting as an input the operator prepares (“Bối cảnh”).',
  },
  {
    name: 'Capture style',
    explanation:
      'The captured look of the image or footage. Cover phone versus studio versus cinema capture, sharpness, grain, color, lighting quality, depth of field, and whether the image reads as casual social footage or polished brand production.',
  },
  {
    name: 'Product interaction',
    explanation:
      'The product moment in the post. Cover when and how the product appears, how a person holds, opens, applies, pours, or shows it, how much of the pack or SKU is visible, and what the interaction is meant to demonstrate. A creative pattern in this studio already records a product moment (FR-13, FR-18). The SOP carousel check already asks whether each slide shows the right product. On a generated carousel, the featured product appears on the slides the story assigns it to (D-51).',
  },
  {
    name: 'Variation & continuity',
    explanation:
      'What stays the same and what changes across the post. Cover character, product, setting, color, and story beat from slide to slide or shot to shot. On a per-post prompt this is that post’s own continuity. The SOP already asks for consistent character and visual style across slides.',
  },
  {
    name: 'Native editing',
    explanation:
      'The edit that makes the post feel native to the social feed. Cover cut rhythm, slide order, on-screen text, captions, stickers, transitions, speed, and whether the finish reads as in-app social editing or as a polished post-production cut. On a carousel, cover swipe order and on-slide text. On a clip, cover cuts, pacing, and captions.',
  },
] as const

export type DefaultCriterionName = (typeof DEFAULT_CRITERIA)[number]['name']

export type StylePrompt = {
  criteria: Record<DefaultCriterionName, string>
}

export type StylePromptValidation =
  | { ok: true; prompt: StylePrompt }
  | { ok: false; error: string }

export const STYLE_PROMPT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['criteria'],
  properties: {
    criteria: {
      type: 'object',
      additionalProperties: false,
      required: DEFAULT_CRITERIA.map((criterion) => criterion.name),
      properties: Object.fromEntries(
        DEFAULT_CRITERIA.map((criterion) => [criterion.name, { type: 'string', minLength: 1 }]),
      ),
    },
  },
} as const

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (trimmed.length === 0) return 0
  return trimmed.split(/\s+/).filter(Boolean).length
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

export function parseStylePromptJson(raw: string): StylePromptValidation {
  let parsed: unknown
  try {
    parsed = JSON.parse(extractJsonText(raw))
  } catch {
    return { ok: false, error: 'Style-prompt reply is not valid JSON.' }
  }
  return validateStylePrompt(parsed)
}

export function validateStylePrompt(value: unknown): StylePromptValidation {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'Style-prompt JSON must be an object with criteria.' }
  }
  const record = value as Record<string, unknown>
  const source =
    record.criteria !== undefined && typeof record.criteria === 'object' && record.criteria !== null
      ? (record.criteria as Record<string, unknown>)
      : record

  const criteria = {} as Record<DefaultCriterionName, string>
  const errors: string[] = []
  for (const criterion of DEFAULT_CRITERIA) {
    const text = source[criterion.name]
    if (typeof text !== 'string' || text.trim().length === 0) {
      errors.push(`Style prompt is missing criterion ${criterion.name}.`)
      continue
    }
    const words = countWords(text)
    if (words < MIN_CRITERION_WORDS || words > MAX_CRITERION_WORDS) {
      errors.push(
        `Criterion ${criterion.name} has ${words} words; each criterion must be 200 to 300 words.`,
      )
      continue
    }
    criteria[criterion.name] = text
  }
  if (errors.length > 0) return { ok: false, error: errors.join(' ') }
  return { ok: true, prompt: { criteria } }
}

export function criterionWordCounts(prompt: StylePrompt): Record<DefaultCriterionName, number> {
  return Object.fromEntries(
    DEFAULT_CRITERIA.map((criterion) => [criterion.name, countWords(prompt.criteria[criterion.name])]),
  ) as Record<DefaultCriterionName, number>
}

export function repairUserMessage(validationError: string): string {
  return [
    'The previous reply failed validation.',
    `Validation error: ${validationError}`,
    'Return only structured JSON with criteria.',
    'Use the seven default criterion names as keys.',
    'Each criterion must be 200 to 300 words and follow that criterion’s D-50 explanation.',
    'Aim for about 250 words in every criterion. Count the words before you return.',
  ].join('\n')
}

export function defaultCriteriaInstruction(): string {
  return DEFAULT_CRITERIA.map(
    (criterion) => `${criterion.name}: ${criterion.explanation}`,
  ).join('\n')
}
