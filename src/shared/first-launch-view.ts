import { t } from './i18n'
import type { OutputFolderResult, ProfileSummary } from './operations'

export type FirstLaunchPresentation = {
  askForName: boolean
  nameMessage: string | null
  folderFailure: {
    displayName: string
    message: string
    location: string
    folderLabel: string
    recheckLabel: string
  } | null
  needsRecheck: boolean
  recheckLabel: string | null
  checked: {
    displayName: string
    message: string
    retention: string
  } | null
  briefEnabled: boolean
  provesLaterWrite: false
}

export function presentFirstLaunch(input: {
  profile: ProfileSummary | null
  folder: OutputFolderResult
  nameMessage?: string
  retention: string
  keysReady?: boolean
}): FirstLaunchPresentation {
  const folderFailure =
    input.profile && input.folder.status === 'failed'
      ? {
          displayName: input.profile.displayName,
          message: input.folder.message,
          location: input.folder.location,
          folderLabel: t('firstLaunch.folderLabel'),
          recheckLabel: t('firstLaunch.recheck'),
        }
      : null
  const needsRecheck = input.profile !== null && input.folder.status === 'unchecked'
  const checked =
    input.profile && input.folder.status === 'ok'
      ? {
          displayName: input.profile.displayName,
          message: t('firstLaunch.checked'),
          retention: input.retention,
        }
      : null

  return {
    askForName: input.profile === null,
    nameMessage: input.profile === null ? (input.nameMessage ?? null) : null,
    folderFailure,
    needsRecheck,
    recheckLabel: needsRecheck ? t('firstLaunch.recheck') : null,
    checked,
    briefEnabled: Boolean(input.profile) && input.keysReady === true,
    provesLaterWrite: false,
  }
}
