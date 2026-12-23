export type ProviderKeys = {
  anthropicApiKey: string
  openaiApiKey: string
}

export function readProviderKeys(
  env: NodeJS.ProcessEnv = process.env,
  needed: { anthropic?: boolean; openai?: boolean } = { anthropic: true, openai: true },
): ProviderKeys {
  const anthropicApiKey = env.ANTHROPIC_API_KEY?.trim() ?? ''
  const openaiApiKey = env.OPENAI_API_KEY?.trim() ?? ''
  const missing: string[] = []
  if (needed.anthropic !== false && anthropicApiKey.length === 0) missing.push('ANTHROPIC_API_KEY')
  if (needed.openai !== false && openaiApiKey.length === 0) missing.push('OPENAI_API_KEY')
  if (missing.length > 0) {
    throw new Error(`Missing environment ${missing.join(' and ')}. Keys stay in the environment.`)
  }
  return { anthropicApiKey, openaiApiKey }
}

export function redactSecrets(text: string, keys: Partial<ProviderKeys> = {}): string {
  let redacted = text
  for (const value of [keys.anthropicApiKey, keys.openaiApiKey]) {
    if (value && value.length > 0) redacted = redacted.split(value).join('[redacted]')
  }
  return redacted
    .replace(/sk-ant-[A-Za-z0-9_-]+/g, '[redacted]')
    .replace(/sk-proj-[A-Za-z0-9_-]+/g, '[redacted]')
    .replace(/sk-[A-Za-z0-9]{20,}/g, '[redacted]')
}
