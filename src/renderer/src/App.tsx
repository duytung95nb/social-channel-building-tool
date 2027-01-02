import { useEffect, useState } from 'react'
import { keysReady, missingKeysBanner } from '../../shared/credentials-view'
import { presentFirstLaunch } from '../../shared/first-launch-view'
import { t } from '../../shared/i18n'
import type { ModelChoices, ModelConfig } from '../../shared/model-settings'
import type {
  CredentialProvider,
  CredentialResult,
  MeResult,
  OutputFolderResult,
  SettingsResult,
} from '../../shared/operations'
import { Library } from './Library'
import { Queue } from './Queue'
import './App.css'

const emptyCredential: CredentialResult = {
  configured: false,
  last4: null,
  verifiedAt: null,
  status: null,
}

function qualityLabel(value: string): string {
  if (value === 'low') return t('modelSettings.qualityLow')
  if (value === 'medium') return t('modelSettings.qualityMedium')
  if (value === 'high') return t('modelSettings.qualityHigh')
  if (value === 'xhigh') return t('modelSettings.qualityXhigh')
  if (value === 'max') return t('modelSettings.qualityMax')
  if (value === 'auto') return t('modelSettings.qualityAuto')
  return value
}

function ModelSettingsFields(props: {
  draft: ModelConfig
  choices: ModelChoices
  message?: string
  pending: boolean
  onChange: (field: keyof ModelConfig, value: string) => void
  onSave: () => void
}) {
  return (
    <section>
      <p>{t('modelSettings.hint')}</p>
      <label htmlFor="model-script">{t('modelSettings.scriptLabel')}</label>
      <select
        id="model-script"
        value={props.draft.script}
        onChange={(event) => props.onChange('script', event.target.value)}
      >
        {props.choices.script.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
      <label htmlFor="model-rewrite">{t('modelSettings.rewritePromptsLabel')}</label>
      <select
        id="model-rewrite"
        value={props.draft.rewritePrompts}
        onChange={(event) => props.onChange('rewritePrompts', event.target.value)}
      >
        {props.choices.rewritePrompts.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
      <label htmlFor="model-image">{t('modelSettings.imageLabel')}</label>
      <select
        id="model-image"
        value={props.draft.image}
        onChange={(event) => props.onChange('image', event.target.value)}
      >
        {props.choices.image.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
      <label htmlFor="model-quality">{t('modelSettings.imageQualityLabel')}</label>
      <select
        id="model-quality"
        value={props.draft.imageQuality}
        onChange={(event) => props.onChange('imageQuality', event.target.value)}
      >
        {props.choices.imageQuality.map((value) => (
          <option key={value} value={value}>
            {qualityLabel(value)}
          </option>
        ))}
      </select>
      {props.message ? (
        <p className="alert" role="alert">
          {props.message}
        </p>
      ) : null}
      <button type="button" onClick={props.onSave} disabled={props.pending}>
        {t('modelSettings.save')}
      </button>
    </section>
  )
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
  const [showLibrary, setShowLibrary] = useState(false)
  const [showQueue, setShowQueue] = useState(false)
  const [modelDraft, setModelDraft] = useState<ModelConfig | null>(null)
  const [modelChoices, setModelChoices] = useState<ModelChoices | null>(null)
  const [modelMessage, setModelMessage] = useState<string | undefined>()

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
      setModelDraft(nextMe.modelConfig)
      setModelChoices(nextMe.modelChoices)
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
      setModelDraft(nextMe.modelConfig)
      setModelChoices(nextMe.modelChoices)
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

  async function saveModelSettings(): Promise<void> {
    if (pending || !modelDraft) return
    setPending(true)
    try {
      const result = await window.studio.updateModelSettings(modelDraft)
      setModelDraft(result.modelConfig)
      setModelChoices(result.modelChoices)
      setModelMessage(result.message)
      const nextMe = await window.studio.me()
      setMe(nextMe)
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
    <main className={(showLibrary || showQueue) && me?.profile ? 'wide' : undefined}>
      <h1>{title}</h1>
      {showQueue && me?.profile ? (
        <Queue
          onBack={() => {
            setShowQueue(false)
          }}
        />
      ) : showLibrary && me?.profile ? (
        <Library
          onBack={() => {
            setShowLibrary(false)
          }}
        />
      ) : showSettings && settings ? (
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
          {me?.profile && modelDraft && modelChoices ? (
            <ModelSettingsFields
              draft={modelDraft}
              choices={modelChoices}
              message={modelMessage}
              pending={pending}
              onChange={(field, value) => {
                setModelDraft({ ...modelDraft, [field]: value })
                setModelMessage(undefined)
              }}
              onSave={() => void saveModelSettings()}
            />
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
              <button type="button" onClick={() => setShowQueue(true)}>
                {t('queue.title')}
              </button>
              <button type="button" onClick={() => setShowLibrary(true)}>
                {t('library.title')}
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
