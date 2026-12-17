export const operationNames = ['me', 'outputFolder', 'logRendererError'] as const

export type OperationName = (typeof operationNames)[number]

export type MeResult = {
  appId: string
  productName: string
  title: string
  profile: null
}

export type OutputFolderResult = {
  status: 'unchecked'
}

export type LogRendererErrorParams = {
  message: string
  detail?: any
  component?: string
}

export type OperationResults = {
  me: MeResult
  outputFolder: OutputFolderResult
  logRendererError: { success: true }
}

export type StudioBridge = {
  me: () => Promise<MeResult>
  outputFolder: () => Promise<OutputFolderResult>
  logRendererError: (params: LogRendererErrorParams) => Promise<{ success: true }>
}
