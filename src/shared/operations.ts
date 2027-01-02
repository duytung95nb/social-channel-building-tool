import type { ModelChoices, ModelConfig } from './model-settings'
import type {
  CatalogImageRef,
  CatalogRecord,
  CatalogRecordType,
  CharacterSlot,
  ProductLock,
} from './catalog'
import type { JobProgressEvent } from './job-progress'
import type { JobState } from './job-state'

export const operationNames = [
  'me',
  'outputFolder',
  'logRendererError',
  'settings',
  'setCredential',
  'credential',
  'deleteCredential',
  'updateModelSettings',
  'createUpload',
  'createRecord',
  'updateRecord',
  'records',
  'revisions',
  'jobs',
  'job',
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

export type CreateUploadParams = {
  recordType: CatalogRecordType
  recordId: string
}

export type CreateUploadResult = {
  key?: string
  sha256?: string
  ext?: string
  url?: string
  message?: string
}

export type CreateRecordParams = {
  recordType: CatalogRecordType
  id?: string
  createdBy?: string
  name?: string
  productType?: string
  packagedGood?: boolean
  lock?: ProductLock
  face?: CharacterSlot
  hair?: CharacterSlot
  wardrobe?: CharacterSlot
  description?: string
  referenceImages?: CatalogImageRef[]
  kind?: 'manual' | 'post'
}

export type CreateRecordResult = {
  ok: boolean
  record?: CatalogRecord
  message?: string
}

export type UpdateRecordParams = CreateRecordParams & {
  id: string
  expectedRevision?: number
  archived?: boolean
}

export type UpdateRecordResult = {
  ok: boolean
  record?: CatalogRecord
  conflict?: boolean
  message?: string
}

export type RecordsParams = {
  recordType: CatalogRecordType
  includeArchived?: boolean
}

export type RecordsResult = {
  ok: boolean
  records?: CatalogRecord[]
  message?: string
}

export type RevisionsParams = {
  recordType: CatalogRecordType
  recordId: string
}

export type RecordRevision = {
  recordType: CatalogRecordType
  recordId: string
  revision: number
  savedBy: string
  savedAt: string
  changes: unknown
}

export type RevisionsResult = {
  ok: boolean
  revisions?: RecordRevision[]
  message?: string
}

export type JobSummary = {
  id: string
  ownerId: string
  format: string
  state: JobState
  version: number
  updatedAt: string
  createdAt: string
  runStartFailed: boolean
}

export type JobDetail = JobSummary & {
  idempotencyKey: string
  acceptedAt: string | null
  brief: unknown
  snapshot: unknown
  billing: unknown
  promptTemplateVersion: string
  models: unknown
  script: unknown
  slides: unknown
  runs: unknown
  actions: unknown
  output: unknown
}

export type JobsResult = {
  ok: boolean
  jobs?: JobSummary[]
  message?: string
}

export type JobParams = {
  id: string
}

export type JobResult = {
  ok: boolean
  job?: JobDetail
  message?: string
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
  createUpload: CreateUploadResult
  createRecord: CreateRecordResult
  updateRecord: UpdateRecordResult
  records: RecordsResult
  revisions: RevisionsResult
  jobs: JobsResult
  job: JobResult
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
  createUpload: (params: CreateUploadParams) => Promise<CreateUploadResult>
  createRecord: (params: CreateRecordParams) => Promise<CreateRecordResult>
  updateRecord: (params: UpdateRecordParams) => Promise<UpdateRecordResult>
  records: (params: RecordsParams) => Promise<RecordsResult>
  revisions: (params: RevisionsParams) => Promise<RevisionsResult>
  jobs: () => Promise<JobsResult>
  job: (params: JobParams) => Promise<JobResult>
  onJobProgress: (listener: (event: JobProgressEvent) => void) => () => void
}
