export type ModelConfig = {
  script: string
  rewritePrompts: string
  image: string
  imageQuality: string
}

export type ModelConfigField = keyof ModelConfig

export const MODEL_CONFIG_FIELDS: ModelConfigField[] = [
  'script',
  'rewritePrompts',
  'image',
  'imageQuality',
]

/**
 * Image quality levels named for the OpenAI Image API in mvp-local.md.
 * US-06 / DP-03 kept the default `high` from the versioned config file.
 */
export const IMAGE_QUALITY_LEVELS = ['low', 'medium', 'high', 'xhigh', 'max', 'auto'] as const

/**
 * Higher-cost language models SD-21 names as not the default.
 * Operators may choose them; the versioned config file stays the default source.
 */
export const SD21_LANGUAGE_OVERRIDES = ['claude-opus-5-5', 'claude-fable-5-2'] as const

export type ModelChoices = {
  script: string[]
  rewritePrompts: string[]
  image: string[]
  imageQuality: string[]
}

export function isModelConfig(value: unknown): value is ModelConfig {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return MODEL_CONFIG_FIELDS.every((field) => typeof record[field] === 'string' && record[field] !== '')
}

export function parseModelConfig(raw: string): ModelConfig | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    return isModelConfig(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function uniqueStrings(values: string[]): string[] {
  return [...new Set(values.filter((value) => value.length > 0))]
}

export function modelChoicesFromDefaults(defaults: ModelConfig): ModelChoices {
  const language = uniqueStrings([
    defaults.script,
    defaults.rewritePrompts,
    ...SD21_LANGUAGE_OVERRIDES,
  ])
  return {
    script: language,
    rewritePrompts: language,
    image: uniqueStrings([defaults.image]),
    imageQuality: uniqueStrings([...IMAGE_QUALITY_LEVELS, defaults.imageQuality]),
  }
}

export function isAllowedModelConfig(config: ModelConfig, choices: ModelChoices): boolean {
  return (
    choices.script.includes(config.script) &&
    choices.rewritePrompts.includes(config.rewritePrompts) &&
    choices.image.includes(config.image) &&
    choices.imageQuality.includes(config.imageQuality)
  )
}

export function resolveModelConfig(stored: string | null | undefined, defaults: ModelConfig): ModelConfig {
  const parsed = stored ? parseModelConfig(stored) : null
  if (!parsed) return { ...defaults }
  return {
    script: parsed.script,
    rewritePrompts: parsed.rewritePrompts,
    image: parsed.image,
    imageQuality: parsed.imageQuality,
  }
}
