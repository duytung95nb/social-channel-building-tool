import versionedModelConfig from '../../config/model-config.v1.json'
import {
  isModelConfig,
  modelChoicesFromDefaults,
  type ModelChoices,
  type ModelConfig,
} from '../shared/model-settings'

export function defaultModelConfig(): ModelConfig {
  if (!isModelConfig(versionedModelConfig)) {
    throw new Error('Versioned model config is missing script, rewritePrompts, image, or imageQuality.')
  }
  return {
    script: versionedModelConfig.script,
    rewritePrompts: versionedModelConfig.rewritePrompts,
    image: versionedModelConfig.image,
    imageQuality: versionedModelConfig.imageQuality,
  }
}

export function allowedModelChoices(): ModelChoices {
  return modelChoicesFromDefaults(defaultModelConfig())
}
