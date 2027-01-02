import { t } from '../shared/i18n'
import {
  isAllowedModelConfig,
  isModelConfig,
  resolveModelConfig,
  type ModelChoices,
  type ModelConfig,
} from '../shared/model-settings'
import type { UpdateModelSettingsParams, UpdateModelSettingsResult } from '../shared/operations'
import { getDb } from './db'
import { logError } from './logger'
import { allowedModelChoices, defaultModelConfig } from './model-config'
import { getProfile } from './profile'

type ModelConfigRow = {
  modelConfig: string
}

export function readStoredModelConfig(): string | null {
  const row = getDb().prepare('SELECT modelConfig FROM profile LIMIT 1').get() as
    | ModelConfigRow
    | undefined
  return row?.modelConfig ?? null
}

export function currentModelConfig(): ModelConfig {
  return resolveModelConfig(readStoredModelConfig(), defaultModelConfig())
}

export function currentModelChoices(): ModelChoices {
  return allowedModelChoices()
}

function invalidResult(message: string): UpdateModelSettingsResult {
  return {
    modelConfig: currentModelConfig(),
    modelChoices: currentModelChoices(),
    message,
  }
}

export function updateModelSettings(params: unknown): UpdateModelSettingsResult {
  const profile = getProfile()
  if (!profile) {
    const message = t('errors.model_settings_profile_required')
    logError({
      phase: 'ipc',
      component: 'updateModelSettings',
      message,
    })
    return invalidResult(message)
  }

  if (!isModelConfig(params)) {
    const message = t('errors.model_settings_invalid')
    logError({
      phase: 'ipc',
      component: 'updateModelSettings',
      message,
    })
    return invalidResult(message)
  }

  const next: ModelConfig = {
    script: params.script,
    rewritePrompts: params.rewritePrompts,
    image: params.image,
    imageQuality: params.imageQuality,
  }
  const choices = allowedModelChoices()
  if (!isAllowedModelConfig(next, choices)) {
    const message = t('errors.model_settings_invalid')
    logError({
      phase: 'ipc',
      component: 'updateModelSettings',
      message,
      detail: next,
    })
    return invalidResult(message)
  }

  getDb().prepare('UPDATE profile SET modelConfig = ? WHERE id = ?').run(JSON.stringify(next), profile.id)
  return {
    modelConfig: next,
    modelChoices: choices,
  }
}

export function updateModelSettingsFromArgs(args: unknown[]): UpdateModelSettingsResult {
  return updateModelSettings(args[0] as UpdateModelSettingsParams | undefined)
}
