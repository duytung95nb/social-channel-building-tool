import { readFileSync } from 'node:fs'
import { modelConfigPath, promptPath } from './paths.ts'

export type ModelConfig = {
  version: string
  script: string
  rewritePrompts: string
  image: string
  imageQuality: string
}

export function loadPromptTemplate(path = promptPath): { version: string; body: string } {
  const raw = readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
  const match = raw.match(/^---\npromptTemplateVersion:\s*(\S+)\n---\n([\s\S]*)$/)
  if (!match) {
    throw new Error('Prompt template is missing YAML front matter with promptTemplateVersion.')
  }
  return { version: match[1], body: match[2].trim() }
}

export function loadModelConfig(path = modelConfigPath): ModelConfig {
  const config = JSON.parse(readFileSync(path, 'utf8')) as ModelConfig
  if (!config.version || !config.script || !config.image || !config.imageQuality) {
    throw new Error('Model config is missing version, script, image, or imageQuality.')
  }
  return config
}
