export const JOB_STATES = [
  'briefed',
  'generating_script',
  'awaiting_script_approval',
  'generating_slides',
  'needs_review',
  'regenerating',
  'failed',
  'accepted',
  'dropped',
] as const

export type JobState = (typeof JOB_STATES)[number]

export const JOB_EVENTS = [
  'run_started',
  'script_done_approval',
  'script_done_automatic',
  'approve',
  'send_back',
  'slides_rendered',
  'step_failed',
  'regenerate',
  'regenerated',
  'retry_script',
  'retry_slides',
  'accept',
  'drop',
] as const

export type JobEvent = (typeof JOB_EVENTS)[number]

export const TERMINAL_JOB_STATES = ['accepted', 'dropped'] as const

export type JobTransitionRow = {
  from: JobState | 'new'
  event: JobEvent | 'brief_submitted'
  to: JobState | 'retry_slides_target'
}

const NON_TERMINAL_STATES: JobState[] = JOB_STATES.filter(
  (state) => state !== 'accepted' && state !== 'dropped',
)

/** Legal transitions from mvp-local.md §4. Briefed is the stored instant after save. */
export const JOB_TRANSITIONS: readonly JobTransitionRow[] = [
  { from: 'new', event: 'brief_submitted', to: 'briefed' },
  { from: 'briefed', event: 'run_started', to: 'generating_script' },
  { from: 'generating_script', event: 'script_done_approval', to: 'awaiting_script_approval' },
  { from: 'generating_script', event: 'script_done_automatic', to: 'generating_slides' },
  { from: 'awaiting_script_approval', event: 'approve', to: 'generating_slides' },
  { from: 'awaiting_script_approval', event: 'send_back', to: 'generating_script' },
  { from: 'generating_slides', event: 'slides_rendered', to: 'needs_review' },
  { from: 'generating_script', event: 'step_failed', to: 'failed' },
  { from: 'generating_slides', event: 'step_failed', to: 'failed' },
  { from: 'regenerating', event: 'step_failed', to: 'failed' },
  { from: 'needs_review', event: 'regenerate', to: 'regenerating' },
  { from: 'regenerating', event: 'regenerated', to: 'needs_review' },
  { from: 'failed', event: 'retry_script', to: 'generating_script' },
  { from: 'failed', event: 'retry_slides', to: 'retry_slides_target' },
  { from: 'needs_review', event: 'accept', to: 'accepted' },
  ...NON_TERMINAL_STATES.map((from) => ({ from, event: 'drop' as const, to: 'dropped' as const })),
]

export type JobTransitionContext = {
  failedFrom?: JobState
}

export type JobTransitionResult =
  | { ok: true; to: JobState }
  | { ok: false; reason: 'illegal' }

export function isJobState(value: unknown): value is JobState {
  return typeof value === 'string' && (JOB_STATES as readonly string[]).includes(value)
}

export function isJobEvent(value: unknown): value is JobEvent {
  return typeof value === 'string' && (JOB_EVENTS as readonly string[]).includes(value)
}

export function isTerminalJobState(state: JobState): boolean {
  return state === 'accepted' || state === 'dropped'
}

function retrySlidesTarget(failedFrom: JobState | undefined): JobState | null {
  if (failedFrom === 'regenerating') return 'regenerating'
  if (failedFrom === 'generating_slides') return 'generating_slides'
  return null
}

export function nextJobState(
  from: JobState | 'new',
  event: JobEvent | 'brief_submitted',
  context: JobTransitionContext = {},
): JobTransitionResult {
  const row = JOB_TRANSITIONS.find((entry) => entry.from === from && entry.event === event)
  if (!row) return { ok: false, reason: 'illegal' }
  if (row.to === 'retry_slides_target') {
    const target = retrySlidesTarget(context.failedFrom)
    if (!target) return { ok: false, reason: 'illegal' }
    return { ok: true, to: target }
  }
  return { ok: true, to: row.to }
}
