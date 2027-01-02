import { randomUUID } from 'node:crypto'
import { t } from '../shared/i18n'
import {
  isJobEvent,
  isJobState,
  nextJobState,
  type JobEvent,
  type JobState,
} from '../shared/job-state'
import type { JobProgressEvent } from '../shared/job-progress'
import type { JobDetail, JobParams, JobResult, JobSummary, JobsResult } from '../shared/operations'
import { getDb } from './db'
import { logError } from './logger'
import { getProfile } from './profile'

type JobRow = {
  id: string
  ownerId: string
  format: string
  state: string
  version: number
  idempotencyKey: string
  acceptedAt: string | null
  createdAt: string
  updatedAt: string
  brief: string
  snapshot: string
  billing: string
  promptTemplateVersion: string
  models: string
  script: string
  slides: string
  runs: string
  actions: string
  output: string
}

type JobRuns = {
  startFailed?: boolean
  failedFrom?: JobState
}

export type InsertJobInput = {
  idempotencyKey: string
  format?: string
  brief?: unknown
  snapshot?: unknown
  billing?: unknown
  promptTemplateVersion?: string
  models?: unknown
}

export type TransitionJobInput = {
  id: string
  expectedVersion: number
  event: JobEvent
}

export type JobWriteResult =
  | { ok: true; job: JobDetail }
  | { ok: false; conflict?: boolean; message: string }

type ProgressListener = (event: JobProgressEvent) => void

let progressListener: ProgressListener | null = null

export function setJobProgressListener(listener: ProgressListener | null): void {
  progressListener = listener
}

function emitJobProgress(job: JobDetail): void {
  progressListener?.({
    jobId: job.id,
    state: job.state,
    updatedAt: job.updatedAt,
  })
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown
  } catch {
    return null
  }
}

function parseRuns(value: string): JobRuns {
  const parsed = parseJson(value)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
  const runs = parsed as JobRuns
  return {
    startFailed: runs.startFailed === true,
    failedFrom: isJobState(runs.failedFrom) ? runs.failedFrom : undefined,
  }
}

function toSummary(row: JobRow): JobSummary | null {
  if (!isJobState(row.state)) return null
  const runs = parseRuns(row.runs)
  return {
    id: row.id,
    ownerId: row.ownerId,
    format: row.format,
    state: row.state,
    version: row.version,
    updatedAt: row.updatedAt,
    createdAt: row.createdAt,
    runStartFailed: row.state === 'briefed' && runs.startFailed === true,
  }
}

function toDetail(row: JobRow): JobDetail | null {
  const summary = toSummary(row)
  if (!summary) return null
  return {
    ...summary,
    idempotencyKey: row.idempotencyKey,
    acceptedAt: row.acceptedAt,
    brief: parseJson(row.brief),
    snapshot: parseJson(row.snapshot),
    billing: parseJson(row.billing),
    promptTemplateVersion: row.promptTemplateVersion,
    models: parseJson(row.models),
    script: parseJson(row.script),
    slides: parseJson(row.slides),
    runs: parseJson(row.runs),
    actions: parseJson(row.actions),
    output: parseJson(row.output),
  }
}

function failWrite(message: string, extra?: { conflict?: boolean; detail?: unknown }): JobWriteResult {
  logError({
    phase: 'brief',
    component: 'jobs',
    message,
    detail: extra?.detail,
  })
  return {
    ok: false,
    message,
    ...(extra?.conflict ? { conflict: true } : {}),
  }
}

function failJobs(message: string, detail?: unknown): JobsResult {
  logError({
    phase: 'brief',
    component: 'jobs',
    message,
    detail,
  })
  return { ok: false, message }
}

function failJob(message: string, detail?: unknown): JobResult {
  logError({
    phase: 'brief',
    component: 'job',
    message,
    detail,
  })
  return { ok: false, message }
}

function requireProfile(): { id: string } | { message: string } {
  const profile = getProfile()
  if (!profile) return { message: t('errors.job_profile_required') }
  return { id: profile.id }
}

function readOwnedJob(id: string, ownerId: string): JobRow | undefined {
  return getDb()
    .prepare(
      `SELECT id, ownerId, format, state, version, idempotencyKey, acceptedAt, createdAt, updatedAt,
              brief, snapshot, billing, promptTemplateVersion, models, script, slides, runs, actions, output
       FROM jobs WHERE id = ? AND ownerId = ?`,
    )
    .get(id, ownerId) as JobRow | undefined
}

export function insertBriefedJob(input: InsertJobInput): JobWriteResult {
  const profile = requireProfile()
  if ('message' in profile) return failWrite(profile.message)

  const idempotencyKey = input.idempotencyKey.trim()
  if (!idempotencyKey) return failWrite(t('errors.job_save_failed'))

  const created = nextJobState('new', 'brief_submitted')
  if (!created.ok) return failWrite(t('errors.job_illegal_transition'))

  const now = new Date().toISOString()
  const id = randomUUID()
  const billing = input.billing ?? { mode: 'studio-manual', operatorId: profile.id }

  try {
    getDb()
      .prepare(
        `INSERT INTO jobs (
           id, ownerId, format, state, version, idempotencyKey, acceptedAt, createdAt, updatedAt,
           brief, snapshot, billing, promptTemplateVersion, models, script, slides, runs, actions, output
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        profile.id,
        input.format ?? 'carousel',
        created.to,
        1,
        idempotencyKey,
        null,
        now,
        now,
        JSON.stringify(input.brief ?? {}),
        JSON.stringify(input.snapshot ?? {}),
        JSON.stringify(billing),
        input.promptTemplateVersion ?? '',
        JSON.stringify(input.models ?? {}),
        JSON.stringify({}),
        JSON.stringify([]),
        JSON.stringify({}),
        JSON.stringify([]),
        JSON.stringify({}),
      )
  } catch (error) {
    return failWrite(t('errors.job_save_failed'), { detail: error })
  }

  const row = readOwnedJob(id, profile.id)
  const job = row ? toDetail(row) : null
  if (!job) return failWrite(t('errors.job_save_failed'))
  emitJobProgress(job)
  return { ok: true, job }
}

function applyOwnedUpdate(
  id: string,
  ownerId: string,
  expectedVersion: number,
  nextState: JobState,
  runs: JobRuns,
  acceptedAt: string | null,
): JobWriteResult {
  const updatedAt = new Date().toISOString()
  const result = getDb()
    .prepare(
      `UPDATE jobs
       SET state = ?, version = version + 1, updatedAt = ?, runs = ?, acceptedAt = ?
       WHERE id = ? AND ownerId = ? AND version = ?`,
    )
    .run(nextState, updatedAt, JSON.stringify(runs), acceptedAt, id, ownerId, expectedVersion)

  if (result.changes === 0) {
    const current = readOwnedJob(id, ownerId)
    if (!current) return failWrite(t('errors.job_missing'))
    return failWrite(t('errors.job_conflict'), { conflict: true })
  }

  const row = readOwnedJob(id, ownerId)
  const job = row ? toDetail(row) : null
  if (!job) return failWrite(t('errors.job_save_failed'))
  emitJobProgress(job)
  return { ok: true, job }
}

export function transitionJob(input: TransitionJobInput): JobWriteResult {
  const profile = requireProfile()
  if ('message' in profile) return failWrite(profile.message)
  if (!isJobEvent(input.event)) return failWrite(t('errors.job_illegal_transition'))

  const current = readOwnedJob(input.id, profile.id)
  if (!current) return failWrite(t('errors.job_missing'))
  if (!isJobState(current.state)) return failWrite(t('errors.job_illegal_transition'))

  if (current.version !== input.expectedVersion) {
    return failWrite(t('errors.job_conflict'), { conflict: true })
  }

  const runs = parseRuns(current.runs)
  const next = nextJobState(current.state, input.event, { failedFrom: runs.failedFrom })
  if (!next.ok) return failWrite(t('errors.job_illegal_transition'))

  const nextRuns: JobRuns = { ...runs, startFailed: false }
  if (next.to === 'failed') nextRuns.failedFrom = current.state
  if (next.to !== 'failed' && next.to !== 'briefed') delete nextRuns.failedFrom

  const acceptedAt = next.to === 'accepted' ? new Date().toISOString() : current.acceptedAt
  return applyOwnedUpdate(
    input.id,
    profile.id,
    input.expectedVersion,
    next.to,
    nextRuns,
    acceptedAt,
  )
}

export function failJobRunStart(input: { id: string; expectedVersion: number }): JobWriteResult {
  const profile = requireProfile()
  if ('message' in profile) return failWrite(profile.message)

  const current = readOwnedJob(input.id, profile.id)
  if (!current) return failWrite(t('errors.job_missing'))
  if (current.state !== 'briefed') return failWrite(t('errors.job_illegal_transition'))
  if (current.version !== input.expectedVersion) {
    return failWrite(t('errors.job_conflict'), { conflict: true })
  }

  const runs = parseRuns(current.runs)
  return applyOwnedUpdate(input.id, profile.id, input.expectedVersion, 'briefed', {
    ...runs,
    startFailed: true,
  }, current.acceptedAt)
}

export function listJobs(): JobsResult {
  const profile = requireProfile()
  if ('message' in profile) return failJobs(profile.message)

  const rows = getDb()
    .prepare(
      `SELECT id, ownerId, format, state, version, idempotencyKey, acceptedAt, createdAt, updatedAt,
              brief, snapshot, billing, promptTemplateVersion, models, script, slides, runs, actions, output
       FROM jobs WHERE ownerId = ? ORDER BY updatedAt DESC`,
    )
    .all(profile.id) as JobRow[]

  return {
    ok: true,
    jobs: rows.map(toSummary).filter((job): job is JobSummary => job !== null),
  }
}

export function readJob(params: unknown): JobResult {
  const profile = requireProfile()
  if ('message' in profile) return failJob(profile.message)

  const input = (params ?? {}) as JobParams
  if (typeof input.id !== 'string' || !input.id.trim()) return failJob(t('errors.job_missing'))

  const row = readOwnedJob(input.id, profile.id)
  const job = row ? toDetail(row) : null
  if (!job) return failJob(t('errors.job_missing'))
  return { ok: true, job }
}

export function listJobsFromArgs(_args: unknown[]): JobsResult {
  return listJobs()
}

export function readJobFromArgs(args: unknown[]): JobResult {
  return readJob(args[0] as JobParams | undefined)
}
