import { t } from './i18n'
import { isJobState } from './job-state'
import type { JobSummary } from './operations'

export function jobStateLabel(state: string): string {
  if (!isJobState(state)) return state
  return t(`jobStates.${state}`)
}

export function jobsVisibleOnQueue(jobs: JobSummary[]): JobSummary[] {
  return jobs.filter((job) => job.state !== 'briefed' || job.runStartFailed)
}
