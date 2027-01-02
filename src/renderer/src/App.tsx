import { useEffect, useState } from 'react'
import { keysReady, missingKeysBanner } from '../../shared/credentials-view'
import { presentFirstLaunch } from '../../shared/first-launch-view'
import { t } from '../../shared/i18n'
import type {
  CredentialProvider,
  CredentialResult,
  MeResult,
  OutputFolderResult,
  SettingsResult,
} from '../../shared/operations'
import './App.css'

const emptyCredential: CredentialResult = {
  configured: false,
  last4: null,
  verifiedAt: null,
  status: null,
}

function CredentialFields(props: {
  anthropic: CredentialResult
  openai: CredentialResult
  anthropicDraft: string
  openaiDraft: string
  pending: boolean
  onDraft: (provider: CredentialProvider, value: string) => void
  onSave: (provider: CredentialProvider) => void
  onDelete: (provider: CredentialProvider) => void
}) {
  return (
    <>
      <p>{t('credentials.hint')}</p>
      {(['anthropic', 'openai'] as const).map((provider) => {
        const current = provider === 'anthropic' ? props.anthropic : props.openai
        const draft = provider === 'anthropic' ? props.anthropicDraft : props.openaiDraft
        const label =
          provider === 'anthropic' ? t('credentials.anthropicLabel') : t('credentials.openaiLabel')
        return (
          <section key={provider}>
            <label htmlFor={`${provider}-key`}>{label}</label>
            {current.configured ? (
              <p>
                {t('credentials.last4Label')}: {current.last4}
                {current.verifiedAt
                  ? ` · ${t('credentials.verifiedAtLabel')}: ${current.verifiedAt}`
                  : ''}
                {current.status === 'valid'
                  ? ` · ${t('credentials.statusValid')}`
                  : current.status === 'invalid'
                    ? ` · ${t('credentials.statusInvalid')}`
                    : ''}
              </p>
            ) : null}
            <input
              id={`${provider}-key`}
              type="password"
              value={draft}
              autoComplete="off"
              onChange={(event) => props.onDraft(provider, event.target.value)}
            />
            {current.message ? (
              <p className="alert" role="alert">
                {current.message}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => props.onSave(provider)}
              disabled={props.pending}
            >
              {t('credentials.save')}
            </button>
            {current.configured ? (
              <button
                type="button"
                onClick={() => props.onDelete(provider)}
                disabled={props.pending}
              >
                {t('credentials.delete')}
              </button>
            ) : null}
          </section>
        )
      })}
    </>
  )
}

export function App() {
  const [title, setTitle] = useState<MeResult['title']>('')
  const [me, setMe] = useState<MeResult | null>(null)
  const [folder, setFolder] = useState<OutputFolderResult | null>(null)
  const [settings, setSettings] = useState<SettingsResult | null>(null)
  const [anthropic, setAnthropic] = useState<CredentialResult>(emptyCredential)
  const [openai, setOpenai] = useState<CredentialResult>(emptyCredential)
  const [name, setName] = useState('')
  const [anthropicDraft, setAnthropicDraft] = useState('')
  const [openaiDraft, setOpenaiDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  async function refreshCredentials(): Promise<void> {
    const nextAnthropic = await window.studio.credential({ provider: 'anthropic' })
    const nextOpenai = await window.studio.credential({ provider: 'openai' })
    setAnthropic(nextAnthropic)
    setOpenai(nextOpenai)
  }

  useEffect(() => {
    let cancelled = false
    void window.studio.me().then(async (nextMe) => {
      const nextFolder = await window.studio.outputFolder()
      const nextSettings = await window.studio.settings()
      const nextAnthropic = await window.studio.credential({ provider: 'anthropic' })
      const nextOpenai = await window.studio.credential({ provider: 'openai' })
      if (cancelled) return
      document.title = nextMe.title
      setTitle(nextMe.title)
      setMe(nextMe)
      setFolder(nextFolder)
      setSettings(nextSettings)
      setAnthropic(nextAnthropic)
      setOpenai(nextOpenai)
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
      await refreshCredentials()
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

  async function saveCredential(provider: CredentialProvider): Promise<void> {
    if (pending) return
    const key = provider === 'anthropic' ? anthropicDraft : openaiDraft
    setPending(true)
    try {
      const result = await window.studio.setCredential({ provider, key })
      if (provider === 'anthropic') {
        setAnthropicDraft('')
        setAnthropic(result)
      } else {
        setOpenaiDraft('')
        setOpenai(result)
      }
    } finally {
      setPending(false)
    }
  }

  async function removeCredential(provider: CredentialProvider): Promise<void> {
    if (pending) return
    setPending(true)
    try {
      const result = await window.studio.deleteCredential({ provider })
      if (provider === 'anthropic') {
        setAnthropicDraft('')
        setAnthropic(result)
      } else {
        setOpenaiDraft('')
        setOpenai(result)
      }
    } finally {
      setPending(false)
    }
  }

  const ready = keysReady(anthropic, openai)
  const view =
    me && folder
      ? presentFirstLaunch({
          profile: me.profile,
          folder,
          nameMessage: me.message,
          retention: me.retention,
          keysReady: ready,
        })
      : null

  const credentialForm = me?.profile ? (
    <CredentialFields
      anthropic={anthropic}
      openai={openai}
      anthropicDraft={anthropicDraft}
      openaiDraft={openaiDraft}
      pending={pending}
      onDraft={(provider, value) => {
        if (provider === 'anthropic') setAnthropicDraft(value)
        else setOpenaiDraft(value)
      }}
      onSave={(provider) => void saveCredential(provider)}
      onDelete={(provider) => void removeCredential(provider)}
    />
  ) : null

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
          {credentialForm}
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
          {me?.profile ? (
            <section>
              {missingKeysBanner(anthropic, openai) ? (
                <p className="alert" role="alert">
                  {t('credentials.missingBanner')}{' '}
                  <button type="button" onClick={() => setShowSettings(true)}>
                    {t('credentials.openSettings')}
                  </button>
                </p>
              ) : null}
              <button type="button" disabled={!view?.briefEnabled}>
                {t('credentials.briefNew')}
              </button>
              {credentialForm}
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
