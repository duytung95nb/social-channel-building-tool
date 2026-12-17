import { randomUUID } from 'node:crypto'
import { mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { t } from '../shared/i18n'
import { OUTPUT_FOLDER } from '../shared/operations'

export const OUTPUT_DIRECTORY_NAME = 'output'

export type ProbeFs = {
  mkdirSync: (path: string, options: { recursive: true }) => void
  writeFileSync: (path: string, data: string) => void
  unlinkSync: (path: string) => void
}

const nodeProbeFs: ProbeFs = {
  mkdirSync: (path, options) => {
    mkdirSync(path, options)
  },
  writeFileSync: (path, data) => {
    writeFileSync(path, data)
  },
  unlinkSync: (path) => {
    unlinkSync(path)
  },
}

export type ProbeResult = {
  status: 'ok' | 'failed'
  outputFolder: typeof OUTPUT_FOLDER
  provesLaterWrite: false
  location: string
  message?: string
  code?: string
}

export function outputDirectory(userDataPath: string): string {
  return join(userDataPath, OUTPUT_DIRECTORY_NAME)
}

function errnoCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code
    if (typeof code === 'string' && code.length > 0) return code
  }
  return undefined
}

export function probeOutputDirectory(directoryPath: string, fsOps: ProbeFs = nodeProbeFs): ProbeResult {
  const probeFile = join(directoryPath, `.write-probe-${randomUUID()}`)
  try {
    fsOps.mkdirSync(directoryPath, { recursive: true })
    fsOps.writeFileSync(probeFile, '')
    fsOps.unlinkSync(probeFile)
    return {
      status: 'ok',
      outputFolder: OUTPUT_FOLDER,
      provesLaterWrite: false,
      location: directoryPath,
    }
  } catch (error) {
    try {
      fsOps.unlinkSync(probeFile)
    } catch {
      // The write did not create a probe file, or the file was already removed.
    }
    return {
      status: 'failed',
      outputFolder: OUTPUT_FOLDER,
      provesLaterWrite: false,
      location: directoryPath,
      message: t('errors.output_folder_unwritable'),
      code: errnoCode(error),
    }
  }
}
