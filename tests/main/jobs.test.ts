import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(),
  },
}))

import { app } from 'electron'
import { closeDb, getDb } from '../../src/main/db'
import {
  failJobRunStart,
  insertBriefedJob,
  listJobs,
  readJob,
  setJobProgressListener,
  transitionJob,
} from '../../src/main/jobs'
import { createProfile } from '../../src/main/profile'
import { JOB_TRANSITIONS } from '../../src/shared/job-state'
import type { JobProgressEvent } from '../../src/shared/job-progress'
import strings from '../../src/shared/locales/vi.json'

describe('jobs persistence and queue', () => {
  let tempDir: string
  let progress: JobProgressEvent[]

  beforeEach(() => {
    closeDb()
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-jobs-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
    progress = []
    setJobProgressListener((event) => {
      progress.push(event)
    })
  })

  afterEach(() => {
    setJobProgressListener(null)
    closeDb()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('creates the jobs table, indexes, and identity plus JSON columns', () => {
    const db = getDb()
    const columns = db.prepare('PRAGMA table_info(jobs)').all() as { name: string }[]
    expect(columns.map((column) => column.name)).toEqual([
      'id',
      'ownerId',
      'format',
      'state',
      'version',
      'idempotencyKey',
      'acceptedAt',
      'createdAt',
      'updatedAt',
      'brief',
      'snapshot',
      'billing',
      'promptTemplateVersion',
      'models',
      'script',
      'slides',
      'runs',
      'actions',
      'output',
    ])
    const indexes = db.prepare('PRAGMA index_list(jobs)').all() as {
      name: string
      unique: number
    }[]
    expect(indexes.some((index) => index.name === 'idx_jobs_ownerId_state_updatedAt')).toBe(true)
    const unique = indexes.find((index) => index.name === 'idx_jobs_ownerId_idempotencyKey')
    expect(unique?.unique).toBe(1)
  })

  it('stores a Briefed job for this profile and lists it only after run start fails', () => {
    createProfile('Trân')
    const created = insertBriefedJob({ idempotencyKey: 'brief-1' })
    expect(created.ok).toBe(true)
    if (!created.ok) return
    expect(created.job.state).toBe('briefed')
    expect(created.job.version).toBe(1)
    expect(created.job.runStartFailed).toBe(false)
    expect(listJobs().jobs).toEqual([
      expect.objectContaining({ id: created.job.id, state: 'briefed', runStartFailed: false }),
    ])

    const failed = failJobRunStart({ id: created.job.id, expectedVersion: 1 })
    expect(failed.ok).toBe(true)
    if (!failed.ok) return
    expect(failed.job.state).toBe('briefed')
    expect(failed.job.runStartFailed).toBe(true)
    expect(failed.job.version).toBe(2)
    expect(progress.at(-1)).toEqual({
      jobId: created.job.id,
      state: 'briefed',
      updatedAt: failed.job.updatedAt,
    })
  })

  it('applies each legal persisted transition with the version predicate', () => {
    createProfile('Trân')
    const created = insertBriefedJob({ idempotencyKey: 'brief-flow' })
    expect(created.ok).toBe(true)
    if (!created.ok) return

    const started = transitionJob({
      id: created.job.id,
      expectedVersion: 1,
      event: 'run_started',
    })
    expect(started.ok).toBe(true)
    if (!started.ok) return
    expect(started.job.state).toBe('generating_script')
    expect(started.job.version).toBe(2)

    const waiting = transitionJob({
      id: created.job.id,
      expectedVersion: 2,
      event: 'script_done_approval',
    })
    expect(waiting.ok).toBe(true)
    if (!waiting.ok) return
    expect(waiting.job.state).toBe('awaiting_script_approval')

    const rendering = transitionJob({
      id: created.job.id,
      expectedVersion: 3,
      event: 'approve',
    })
    expect(rendering.ok).toBe(true)
    if (!rendering.ok) return
    expect(rendering.job.state).toBe('generating_slides')

    const review = transitionJob({
      id: created.job.id,
      expectedVersion: 4,
      event: 'slides_rendered',
    })
    expect(review.ok).toBe(true)
    if (!review.ok) return
    expect(review.job.state).toBe('needs_review')

    const accepted = transitionJob({
      id: created.job.id,
      expectedVersion: 5,
      event: 'accept',
    })
    expect(accepted.ok).toBe(true)
    if (!accepted.ok) return
    expect(accepted.job.state).toBe('accepted')
    expect(accepted.job.acceptedAt).toBeTruthy()
    expect(progress.at(-1)).toEqual({
      jobId: created.job.id,
      state: 'accepted',
      updatedAt: accepted.job.updatedAt,
    })
    expect(JOB_TRANSITIONS.length).toBeGreaterThan(10)
  })

  it('returns a conflict for a stale version and leaves the row unchanged', () => {
    createProfile('Trân')
    const created = insertBriefedJob({ idempotencyKey: 'brief-stale' })
    expect(created.ok).toBe(true)
    if (!created.ok) return

    const first = transitionJob({
      id: created.job.id,
      expectedVersion: 1,
      event: 'run_started',
    })
    expect(first.ok).toBe(true)

    const stale = transitionJob({
      id: created.job.id,
      expectedVersion: 1,
      event: 'script_done_approval',
    })
    expect(stale).toEqual({
      ok: false,
      conflict: true,
      message: strings.errors.job_conflict,
    })
    const current = readJob({ id: created.job.id })
    expect(current.job?.state).toBe('generating_script')
    expect(current.job?.version).toBe(2)
  })

  it('rejects an illegal transition and does not change state', () => {
    createProfile('Trân')
    const created = insertBriefedJob({ idempotencyKey: 'brief-illegal' })
    expect(created.ok).toBe(true)
    if (!created.ok) return
    const started = transitionJob({
      id: created.job.id,
      expectedVersion: 1,
      event: 'run_started',
    })
    expect(started.ok).toBe(true)

    const illegal = transitionJob({
      id: created.job.id,
      expectedVersion: 2,
      event: 'accept',
    })
    expect(illegal).toEqual({
      ok: false,
      message: strings.errors.job_illegal_transition,
    })
    expect(readJob({ id: created.job.id }).job?.state).toBe('generating_script')
    expect(readJob({ id: created.job.id }).job?.version).toBe(2)
  })

  it('lists only this profile’s jobs and hides another owner’s row', () => {
    const profile = createProfile('Trân')
    expect(profile.ok).toBe(true)
    if (!profile.ok) return
    const created = insertBriefedJob({ idempotencyKey: 'brief-own' })
    expect(created.ok).toBe(true)
    if (!created.ok) return

    getDb()
      .prepare(
        `INSERT INTO jobs (
           id, ownerId, format, state, version, idempotencyKey, acceptedAt, createdAt, updatedAt,
           brief, snapshot, billing, promptTemplateVersion, models, script, slides, runs, actions, output
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        'other-job',
        'other-owner',
        'carousel',
        'needs_review',
        1,
        'other-key',
        null,
        '2027-01-02T00:00:00.000Z',
        '2027-01-02T00:00:00.000Z',
        '{}',
        '{}',
        '{}',
        '',
        '{}',
        '{}',
        '[]',
        '{}',
        '[]',
        '{}',
      )

    expect(listJobs().jobs?.map((job) => job.id)).toEqual([created.job.id])
    expect(readJob({ id: 'other-job' })).toEqual({
      ok: false,
      message: strings.errors.job_missing,
    })
  })

  it('enforces unique ownerId and idempotencyKey', () => {
    createProfile('Trân')
    expect(insertBriefedJob({ idempotencyKey: 'same-key' }).ok).toBe(true)
    const duplicate = insertBriefedJob({ idempotencyKey: 'same-key' })
    expect(duplicate.ok).toBe(false)
    expect(listJobs().jobs).toHaveLength(1)
  })

  it('persists send-back, regenerate, fail, retry, and drop rows', () => {
    createProfile('Trân')
    const created = insertBriefedJob({ idempotencyKey: 'brief-more' })
    expect(created.ok).toBe(true)
    if (!created.ok) return

    expect(transitionJob({ id: created.job.id, expectedVersion: 1, event: 'run_started' }).ok).toBe(
      true,
    )
    expect(
      transitionJob({ id: created.job.id, expectedVersion: 2, event: 'script_done_approval' }).ok,
    ).toBe(true)
    const sentBack = transitionJob({
      id: created.job.id,
      expectedVersion: 3,
      event: 'send_back',
    })
    expect(sentBack.ok).toBe(true)
    if (!sentBack.ok) return
    expect(sentBack.job.state).toBe('generating_script')

    expect(
      transitionJob({ id: created.job.id, expectedVersion: 4, event: 'script_done_automatic' }).ok,
    ).toBe(true)
    expect(
      transitionJob({ id: created.job.id, expectedVersion: 5, event: 'slides_rendered' }).ok,
    ).toBe(true)
    const regenerating = transitionJob({
      id: created.job.id,
      expectedVersion: 6,
      event: 'regenerate',
    })
    expect(regenerating.ok).toBe(true)
    if (!regenerating.ok) return
    expect(regenerating.job.state).toBe('regenerating')

    const failed = transitionJob({
      id: created.job.id,
      expectedVersion: 7,
      event: 'step_failed',
    })
    expect(failed.ok).toBe(true)
    if (!failed.ok) return
    expect(failed.job.state).toBe('failed')

    const retried = transitionJob({
      id: created.job.id,
      expectedVersion: 8,
      event: 'retry_slides',
    })
    expect(retried.ok).toBe(true)
    if (!retried.ok) return
    expect(retried.job.state).toBe('regenerating')

    const dropped = transitionJob({
      id: created.job.id,
      expectedVersion: 9,
      event: 'drop',
    })
    expect(dropped.ok).toBe(true)
    if (!dropped.ok) return
    expect(dropped.job.state).toBe('dropped')
  })

  it('refuses queue reads before a profile exists', () => {
    expect(listJobs()).toEqual({
      ok: false,
      message: strings.errors.job_profile_required,
    })
  })
})
