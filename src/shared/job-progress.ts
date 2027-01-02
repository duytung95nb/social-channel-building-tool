import { isJobState, type JobState } from './job-state'

export type JobProgressEvent = {
  jobId: string
  state: JobState
  updatedAt: string
}

export function isJobProgressEvent(value: unknown): value is JobProgressEvent {
  if (!value || typeof value !== 'object') return false
  const event = value as Record<string, unknown>
  return (
    typeof event.jobId === 'string' &&
    event.jobId.length > 0 &&
    isJobState(event.state) &&
    typeof event.updatedAt === 'string' &&
    event.updatedAt.length > 0
  )
}
