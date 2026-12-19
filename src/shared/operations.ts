export const operationNames = ['me', 'outputFolder', 'logRendererError', 'settings'] as const

export type OperationName = (typeof operationNames)[number]

/** Relative folder stored on the profile row. The directory on disk is `output`. */
export const OUTPUT_FOLDER = 'output/' as const

export type ProfileSummary = {
  id: string
  displayName: string
  outputFolder: string
  createdAt: string
}

export type MeParams = {
  displayName?: string
}

export type MeResult = {
  appId: string
  productName: string
  title: string
  profile: ProfileSummary | null
  outputFolderSet: boolean
  retention: string
  message?: string
}

export type OutputFolderAction = 'status' | 'recheck' | 'open'

export type OutputFolderParams = {
  action?: OutputFolderAction
}

export type OutputFolderResult =
  | {
      status: 'unchecked'
      outputFolder: typeof OUTPUT_FOLDER
      provesLaterWrite: false
    }
  | {
      status: 'ok'
      outputFolder: typeof OUTPUT_FOLDER
      provesLaterWrite: false
      location: string
    }
  | {
      status: 'failed'
      outputFolder: typeof OUTPUT_FOLDER
      provesLaterWrite: false
      location: string
      message: string
    }
  | {
      status: 'opened'
      outputFolder: typeof OUTPUT_FOLDER
      provesLaterWrite: false
      location: string
    }

export type LogRendererErrorParams = {
  message: string
  detail?: any
  component?: string
}

export type SettingsAction = 'read' | 'openSource'

export type SettingsParams = {
  action?: SettingsAction
}

export type SettingsResult = {
  version: string
  sourceUrl: string
  opened?: boolean
  message?: string
}

export type OperationResults = {
  me: MeResult
  outputFolder: OutputFolderResult
  logRendererError: { success: true }
  settings: SettingsResult
}

export type StudioBridge = {
  me: (params?: MeParams) => Promise<MeResult>
  outputFolder: (params?: OutputFolderParams) => Promise<OutputFolderResult>
  logRendererError: (params: LogRendererErrorParams) => Promise<{ success: true }>
  settings: (params?: SettingsParams) => Promise<SettingsResult>
}
