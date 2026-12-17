/**
 * Sanitizes sensitive information from logs and error details.
 * Redacts:
 * - API keys (sk-...)
 * - Authorization headers
 * - Large binary fields (image bytes)
 */
export function sanitize(input: unknown): unknown {
  if (typeof input === 'string') {
    return sanitizeString(input)
  }

  if (Array.isArray(input)) {
    return input.map(sanitize)
  }

  if (input !== null && typeof input === 'object') {
    const sanitized: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(input)) {
      // Redact authorization headers
      if (key.toLowerCase() === 'authorization') {
        sanitized[key] = '[REDACTED]'
        continue
      }

      // Redact potential image bytes or large binary data in fields often used for them
      if (
        (key.toLowerCase().includes('image') ||
          key.toLowerCase().includes('data') ||
          key.toLowerCase().includes('bytes') ||
          key.toLowerCase().includes('content')) &&
        typeof value === 'string' &&
        value.length > 1024
      ) {
        sanitized[key] = `[REDACTED ${value.length} bytes]`
        continue
      }

      sanitized[key] = sanitize(value)
    }
    return sanitized
  }

  return input
}

function sanitizeString(str: string): string {
  // Redact Anthropic/OpenAI-like keys: sk-...
  // Match sk- followed by 20+ alphanumeric characters, dots, or hyphens
  let sanitized = str.replace(/sk-[a-zA-Z0-9.\-_]{20,}/g, '[REDACTED KEY]')

  // Redact common auth header patterns if they appear in strings
  sanitized = sanitized.replace(/Bearer\s+[a-zA-Z0-9._-]+/gi, 'Bearer [REDACTED]')

  return sanitized
}
