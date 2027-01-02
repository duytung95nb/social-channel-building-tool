import { app, shell } from 'electron'
import { t } from '../shared/i18n'
import { appId, productName } from '../shared/identity'
import {
  OUTPUT_FOLDER,
  type MeResult,
  type OutputFolderAction,
  type OutputFolderParams,
  type OutputFolderResult,
} from '../shared/operations'
import { logError } from './logger'
import { outputDirectory, probeOutputDirectory, type ProbeResult } from './output-probe'
import { currentModelChoices, currentModelConfig } from './model-settings'
import { createProfile, getProfile } from './profile'

let lastProbe: ProbeResult | null = null

export function resetFirstLaunchState(): void {
  lastProbe = null
}

function remember(result: ProbeResult): ProbeResult {
  lastProbe = result
  if (result.status === 'failed') {
    logError({
      phase: 'file',
      component: 'output-folder',
      message: result.message ?? t('errors.output_folder_unwritable'),
      detail: {
        location: result.location,
        ...(result.code ? { code: result.code } : {}),
      },
    })
  }
  return result
}

export function recheckOutputFolder(): ProbeResult {
  return remember(probeOutputDirectory(outputDirectory(app.getPath('userData'))))
}

export function probeExistingProfile(): void {
  if (getProfile()) recheckOutputFolder()
}

function toPublic(probe: ProbeResult): OutputFolderResult {
  if (probe.status === 'failed') {
    return {
      status: 'failed',
      outputFolder: OUTPUT_FOLDER,
      provesLaterWrite: false,
      location: probe.location,
      message: probe.message ?? t('errors.output_folder_unwritable'),
    }
  }
  return {
    status: 'ok',
    outputFolder: OUTPUT_FOLDER,
    provesLaterWrite: false,
    location: probe.location,
  }
}

function unchecked(): OutputFolderResult {
  return { status: 'unchecked', outputFolder: OUTPUT_FOLDER, provesLaterWrite: false }
}

export function readMe(displayName?: string): MeResult {
  let message: string | undefined
  if (displayName !== undefined) {
    const created = createProfile(displayName)
    if (!created.ok) message = created.message
    else if (!lastProbe) recheckOutputFolder()
  }

  const profile = getProfile()
  return {
    appId,
    productName,
    title: t('app.title'),
    profile,
    outputFolderSet: profile?.outputFolder === OUTPUT_FOLDER,
    retention: t('app.retention'),
    modelConfig: currentModelConfig(),
    modelChoices: currentModelChoices(),
    ...(message ? { message } : {}),
  }
}

function displayNameFromArgs(args: unknown[]): string | undefined {
  const params = args[0]
  if (!params || typeof params !== 'object' || !('displayName' in params)) return undefined
  const displayName = (params as { displayName?: unknown }).displayName
  return typeof displayName === 'string' ? displayName : undefined
}

export function readMeFromArgs(args: unknown[]): MeResult {
  return readMe(displayNameFromArgs(args))
}

function actionFromArgs(args: unknown[]): OutputFolderAction {
  const params = args[0]
  if (!params || typeof params !== 'object' || !('action' in params)) return 'status'
  const action = (params as { action?: unknown }).action
  if (action === 'status' || action === 'recheck' || action === 'open') return action
  return 'status'
}

async function openOutputFolder(): Promise<OutputFolderResult> {
  const location = outputDirectory(app.getPath('userData'))
  const error = await shell.openPath(location)
  if (error) {
    const message = t('errors.output_folder_open_failed')
    logError({
      phase: 'file',
      component: 'output-folder',
      message,
      detail: { location, openError: error },
    })
    return {
      status: 'failed',
      outputFolder: OUTPUT_FOLDER,
      provesLaterWrite: false,
      location,
      message,
    }
  }
  return {
    status: 'opened',
    outputFolder: OUTPUT_FOLDER,
    provesLaterWrite: false,
    location,
  }
}

export async function readOutputFolder(params?: OutputFolderParams): Promise<OutputFolderResult> {
  const action = params?.action ?? 'status'
  if (action === 'recheck') return toPublic(recheckOutputFolder())
  if (action === 'open') return openOutputFolder()
  if (!lastProbe) return unchecked()
  return toPublic(lastProbe)
}

export function readOutputFolderFromArgs(args: unknown[]): Promise<OutputFolderResult> {
  return readOutputFolder({ action: actionFromArgs(args) })
}
