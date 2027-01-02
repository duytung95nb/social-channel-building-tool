import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isJobProgressEvent } from '../../src/shared/job-progress'
import { jobStateLabel, jobsVisibleOnQueue } from '../../src/shared/queue-view'
import type { JobSummary } from '../../src/shared/operations'
import strings from '../../src/shared/locales/vi.json'

const root = join(import.meta.dirname, '../..')

function job(partial: Partial<JobSummary> & Pick<JobSummary, 'id' | 'state'>): JobSummary {
  return {
    ownerId: 'owner-1',
    format: 'carousel',
    version: 1,
    updatedAt: '2027-01-02T00:00:00.000Z',
    createdAt: '2027-01-02T00:00:00.000Z',
    runStartFailed: false,
    ...partial,
  }
}

describe('queue view', () => {
  it('hides Briefed unless run start failed', () => {
    const hidden = job({ id: 'job-briefed', state: 'briefed' })
    const shown = job({ id: 'job-failed-start', state: 'briefed', runStartFailed: true })
    const generating = job({ id: 'job-script', state: 'generating_script' })
    expect(jobsVisibleOnQueue([hidden, shown, generating]).map((row) => row.id)).toEqual([
      'job-failed-start',
      'job-script',
    ])
    expect(jobStateLabel('briefed')).toBe(strings.jobStates.briefed)
    expect(jobStateLabel('generating_script')).toBe(strings.jobStates.generating_script)
  })

  it('accepts only job-progress payloads with jobId, state, and updatedAt', () => {
    expect(
      isJobProgressEvent({
        jobId: 'job-1',
        state: 'needs_review',
        updatedAt: '2027-01-02T00:00:00.000Z',
      }),
    ).toBe(true)
    expect(isJobProgressEvent({ jobId: 'job-1', state: 'needs_review' })).toBe(false)
    expect(isJobProgressEvent({ jobId: 'job-1', state: 'unknown', updatedAt: 'now' })).toBe(false)
  })

  it('keeps Hàng đợi copy in Vietnamese and refetches on job-progress', () => {
    const queue = readFileSync(join(root, 'src/renderer/src/Queue.tsx'), 'utf8')
    const app = readFileSync(join(root, 'src/renderer/src/App.tsx'), 'utf8')
    expect(strings.queue.title).toBe('Hàng đợi')
    expect(queue).toContain("t('queue.title')")
    expect(queue).toContain('window.studio.jobs()')
    expect(queue).toContain('window.studio.job({ id: event.jobId })')
    expect(queue).toContain('window.studio.onJobProgress')
    expect(queue).toContain('jobsVisibleOnQueue')
    expect(queue).not.toContain('Hàng đợi')
    expect(queue).not.toMatch(/acceptJob|dropJob|regenerateJob|Chấp nhận|Bỏ|Tạo lại/)
    expect(app).toContain("t('queue.title')")
    expect(app).toContain('<Queue')
  })
})
