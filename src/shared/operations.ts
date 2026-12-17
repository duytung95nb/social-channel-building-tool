export const operationNames = ['me', 'outputFolder'] as const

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

export type OperationResults = {
  me: MeResult
  outputFolder: OutputFolderResult
}

export type StudioBridge = {
  [K in OperationName]: () => Promise<OperationResults[K]>
}
