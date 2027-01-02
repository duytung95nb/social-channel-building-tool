import type { CredentialResult } from './operations'

export function keysReady(anthropic: CredentialResult, openai: CredentialResult): boolean {
  return (
    anthropic.configured &&
    anthropic.status === 'valid' &&
    openai.configured &&
    openai.status === 'valid'
  )
}

export function missingKeysBanner(
  anthropic: CredentialResult,
  openai: CredentialResult,
): boolean {
  return !keysReady(anthropic, openai)
}
