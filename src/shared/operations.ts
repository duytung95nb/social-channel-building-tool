import type { ModelChoices, ModelConfig } from './model-settings'

export const operationNames = [
  'me',
  'outputFolder',
  'logRendererError',
  'settings',
  'setCredential',
  'credential',
  'deleteCredential',
  'updateModelSettings',
] as const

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
  modelConfig: ModelConfig
  modelChoices: ModelChoices
  message?: string
}

export type UpdateModelSettingsParams = ModelConfig

export type UpdateModelSettingsResult = {
  modelConfig: ModelConfig
  modelChoices: ModelChoices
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

export type CredentialProvider = 'anthropic' | 'openai'

export type CredentialStatus = 'valid' | 'invalid'

export type CredentialResult = {
  configured: boolean
  last4: string | null
  verifiedAt: string | null
  status: CredentialStatus | null
  message?: string
}

export type SetCredentialParams = {
  provider: CredentialProvider
  key: string
}

export type CredentialParams = {
  provider: CredentialProvider
}

export type DeleteCredentialParams = {
  provider: CredentialProvider
}

export type OperationResults = {
  me: MeResult
  outputFolder: OutputFolderResult
  logRendererError: { success: true }
  settings: SettingsResult
  setCredential: CredentialResult
  credential: CredentialResult
  deleteCredential: CredentialResult
  updateModelSettings: UpdateModelSettingsResult
}

export type StudioBridge = {
  me: (params?: MeParams) => Promise<MeResult>
  outputFolder: (params?: OutputFolderParams) => Promise<OutputFolderResult>
  logRendererError: (params: LogRendererErrorParams) => Promise<{ success: true }>
  settings: (params?: SettingsParams) => Promise<SettingsResult>
  setCredential: (params: SetCredentialParams) => Promise<CredentialResult>
  credential: (params: CredentialParams) => Promise<CredentialResult>
  deleteCredential: (params: DeleteCredentialParams) => Promise<CredentialResult>
  updateModelSettings: (params: UpdateModelSettingsParams) => Promise<UpdateModelSettingsResult>
}
