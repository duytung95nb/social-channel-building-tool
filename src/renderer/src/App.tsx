import { useEffect, useState } from 'react'
import { presentFirstLaunch } from '../../shared/first-launch-view'
import { t } from '../../shared/i18n'
import type { MeResult, OutputFolderResult, SettingsResult } from '../../shared/operations'
import './App.css'

export function App() {
  const [title, setTitle] = useState<MeResult['title']>('')
  const [me, setMe] = useState<MeResult | null>(null)
  const [folder, setFolder] = useState<OutputFolderResult | null>(null)
  const [settings, setSettings] = useState<SettingsResult | null>(null)
  const [name, setName] = useState('')
  const [pending, setPending] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    let cancelled = false
    void window.studio.me().then(async (nextMe) => {
      const nextFolder = await window.studio.outputFolder()
      const nextSettings = await window.studio.settings()
      if (cancelled) return
      document.title = nextMe.title
      setTitle(nextMe.title)
      setMe(nextMe)
      setFolder(nextFolder)
      setSettings(nextSettings)
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function saveName(): Promise<void> {
    if (pending) return
    setPending(true)
    try {
      const nextMe = await window.studio.me({ displayName: name })
      const nextFolder = await window.studio.outputFolder()
      setMe(nextMe)
      setFolder(nextFolder)
    } finally {
      setPending(false)
    }
  }

  async function recheck(): Promise<void> {
    if (pending) return
    setPending(true)
    try {
      const nextFolder = await window.studio.outputFolder({ action: 'recheck' })
      setFolder(nextFolder)
    } finally {
      setPending(false)
    }
  }

  async function openSource(): Promise<void> {
    if (pending) return
    setPending(true)
    try {
      const nextSettings = await window.studio.settings({ action: 'openSource' })
      setSettings(nextSettings)
    } finally {
      setPending(false)
    }
  }

  const view =
    me && folder
      ? presentFirstLaunch({
          profile: me.profile,
          folder,
          nameMessage: me.message,
          retention: me.retention,
        })
      : null

  return (
    <main>
      <h1>{title}</h1>
      {showSettings && settings ? (
        <section>
          <h2>{t('settings.title')}</h2>
          <p>
            {t('settings.versionLabel')}: {settings.version}
          </p>
          <p>
            {t('settings.sourceLabel')}: {settings.sourceUrl}
          </p>
          <button type="button" onClick={() => void openSource()} disabled={pending}>
            {t('settings.openSource')}
          </button>
          {settings.message ? (
            <p className="alert" role="alert">
              {settings.message}
            </p>
          ) : null}
          <button type="button" onClick={() => setShowSettings(false)}>
            {t('settings.back')}
          </button>
        </section>
      ) : (
        <>
          {view?.askForName ? (
            <section>
              <p>{t('firstLaunch.nameHint')}</p>
              <label htmlFor="display-name">{t('firstLaunch.nameLabel')}</label>
              <input
                id="display-name"
                value={name}
                autoComplete="off"
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') void saveName()
                }}
              />
              {view.nameMessage ? (
                <p className="alert" role="alert">
                  {view.nameMessage}
                </p>
              ) : null}
              <button type="button" onClick={() => void saveName()} disabled={pending}>
                {t('firstLaunch.continue')}
              </button>
              <p>{me?.retention}</p>
            </section>
          ) : null}
          {view?.folderFailure ? (
            <section>
              <p>{view.folderFailure.displayName}</p>
              <p className="alert" role="alert">
                {view.folderFailure.message}
              </p>
              <p>
                {view.folderFailure.folderLabel}: {view.folderFailure.location}
              </p>
              <button type="button" onClick={() => void recheck()} disabled={pending}>
                {view.folderFailure.recheckLabel}
              </button>
            </section>
          ) : null}
          {view?.needsRecheck ? (
            <section>
              <button type="button" onClick={() => void recheck()} disabled={pending}>
                {view.recheckLabel}
              </button>
            </section>
          ) : null}
          {view?.checked ? (
            <section>
              <p>{view.checked.displayName}</p>
              <p>{view.checked.message}</p>
              <p>{view.checked.retention}</p>
            </section>
          ) : null}
          <button type="button" onClick={() => setShowSettings(true)}>
            {t('settings.title')}
          </button>
        </>
      )}
    </main>
  )
}
