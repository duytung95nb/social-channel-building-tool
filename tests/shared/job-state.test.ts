import { describe, expect, it } from 'vitest'
import {
  JOB_TRANSITIONS,
  nextJobState,
  type JobEvent,
  type JobState,
} from '../../src/shared/job-state'

describe('job transition table', () => {
  it('accepts every legal row, including retry-slides destinations', () => {
    for (const row of JOB_TRANSITIONS) {
      if (row.to === 'retry_slides_target') {
        expect(
          nextJobState('failed', 'retry_slides', { failedFrom: 'generating_slides' }),
        ).toEqual({ ok: true, to: 'generating_slides' })
        expect(nextJobState('failed', 'retry_slides', { failedFrom: 'regenerating' })).toEqual({
          ok: true,
          to: 'regenerating',
        })
        continue
      }
      expect(nextJobState(row.from, row.event)).toEqual({ ok: true, to: row.to })
    }
  })

  it('stores Briefed on submit and starts Generating script only after run start', () => {
    expect(nextJobState('new', 'brief_submitted')).toEqual({ ok: true, to: 'briefed' })
    expect(nextJobState('briefed', 'run_started')).toEqual({
      ok: true,
      to: 'generating_script',
    })
  })

  it('rejects an illegal transition', () => {
    expect(nextJobState('generating_script', 'accept')).toEqual({ ok: false, reason: 'illegal' })
    expect(nextJobState('accepted', 'drop')).toEqual({ ok: false, reason: 'illegal' })
    expect(nextJobState('dropped', 'retry_script')).toEqual({ ok: false, reason: 'illegal' })
    expect(nextJobState('failed', 'retry_slides')).toEqual({ ok: false, reason: 'illegal' })
    expect(nextJobState('needs_review', 'approve' as JobEvent)).toEqual({
      ok: false,
      reason: 'illegal',
    })
    expect(nextJobState('briefed', 'accept' as JobEvent)).toEqual({ ok: false, reason: 'illegal' })
  })

  it('treats Accepted and Dropped as terminal', () => {
    const events: Array<JobEvent | 'brief_submitted'> = [
      'run_started',
      'script_done_approval',
      'approve',
      'accept',
      'drop',
      'retry_script',
    ]
    for (const state of ['accepted', 'dropped'] as JobState[]) {
      for (const event of events) {
        expect(nextJobState(state, event).ok).toBe(false)
      }
    }
  })
})
