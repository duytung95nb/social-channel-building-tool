import { app, shell } from 'electron'
import { t } from '../shared/i18n'
import { isPublishedSourceUrl, sourceUrlForVersion } from '../shared/release'
import type { SettingsParams, SettingsResult } from '../shared/operations'
import { logError } from './logger'

export function readSettings(): SettingsResult {
  const version = app.getVersion()
  return {
    version,
    sourceUrl: sourceUrlForVersion(version),
  }
}

export async function openPublishedSource(): Promise<SettingsResult> {
  const current = readSettings()
  if (!isPublishedSourceUrl(current.sourceUrl)) {
    const message = t('errors.source_open_failed')
    logError({
      phase: 'ipc',
      component: 'settings',
      message,
      detail: { sourceUrl: current.sourceUrl },
    })
    return { ...current, opened: false, message }
  }

  try {
    await shell.openExternal(current.sourceUrl)
    return { ...current, opened: true }
  } catch (error) {
    const message = t('errors.source_open_failed')
    logError({
      phase: 'ipc',
      component: 'settings',
      message,
      detail: {
        sourceUrl: current.sourceUrl,
        openError: error instanceof Error ? error.message : String(error),
      },
    })
    return { ...current, opened: false, message }
  }
}

function actionFromArgs(args: unknown[]): SettingsParams['action'] {
  const params = args[0]
  if (!params || typeof params !== 'object' || !('action' in params)) return 'read'
  const action = (params as { action?: unknown }).action
  if (action === 'read' || action === 'openSource') return action
  return 'read'
}

export async function readSettingsFromArgs(args: unknown[]): Promise<SettingsResult> {
  const action = actionFromArgs(args)
  if (action === 'openSource') return openPublishedSource()
  return readSettings()
}
