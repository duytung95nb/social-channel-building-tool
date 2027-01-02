import { useEffect, useState } from 'react'
import { t } from '../../shared/i18n'
import { isJobProgressEvent } from '../../shared/job-progress'
import type { JobSummary } from '../../shared/operations'
import { jobStateLabel, jobsVisibleOnQueue } from '../../shared/queue-view'

export function Queue(props: { onBack: () => void }) {
  const [jobs, setJobs] = useState<JobSummary[]>([])
  const [message, setMessage] = useState<string | undefined>()

  async function refetchQueue(): Promise<void> {
    const result = await window.studio.jobs()
    if (!result.ok) {
      setMessage(result.message)
      setJobs([])
      return
    }
    setMessage(undefined)
    setJobs(result.jobs ?? [])
  }

  useEffect(() => {
    let cancelled = false
    void refetchQueue()
    const stop = window.studio.onJobProgress((event) => {
      if (!isJobProgressEvent(event) || cancelled) return
      void window.studio.job({ id: event.jobId }).then(() => {
        if (!cancelled) void refetchQueue()
      })
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [])

  const visible = jobsVisibleOnQueue(jobs)

  return (
    <section className="queue">
      <h2>{t('queue.title')}</h2>
      {message ? (
        <p className="alert" role="alert">
          {message}
        </p>
      ) : null}
      {visible.length === 0 ? <p>{t('queue.empty')}</p> : null}
      {visible.length > 0 ? (
        <ul className="record-list">
          {visible.map((job) => (
            <li key={job.id}>
              <p>
                {t('queue.stateLabel')}: {jobStateLabel(job.state)}
              </p>
              <p>
                {t('queue.updatedAtLabel')}: {job.updatedAt}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      <button type="button" onClick={props.onBack}>
        {t('queue.back')}
      </button>
    </section>
  )
}
