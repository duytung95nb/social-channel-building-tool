import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { app, type BrowserWindow } from 'electron'
import { credentialsPath } from './credentials'

function fileContains(path: string, secret: string): boolean {
  if (!existsSync(path)) return false
  return readFileSync(path).includes(secret)
}

function writeProbe(path: string, payload: unknown): void {
  const temporary = `${path}.tmp`
  writeFileSync(temporary, JSON.stringify(payload))
  renameSync(temporary, path)
}

function waitForLoad(win: BrowserWindow): Promise<void> {
  return new Promise((resolve) => {
    win.webContents.once('did-finish-load', () => resolve())
  })
}

async function waitForSelector(win: BrowserWindow, selector: string): Promise<boolean> {
  const deadline = Date.now() + 10_000
  while (Date.now() < deadline) {
    const found = (await win.webContents.executeJavaScript(
      `Boolean(document.querySelector(${JSON.stringify(selector)}))`,
    )) as boolean
    if (found) return true
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  return false
}

export async function publishVal11Probe(win: BrowserWindow, probeFile: string): Promise<void> {
  const anthropicSecret = process.env.CAROUSEL_STUDIO_FIXTURE_ANTHROPIC ?? ''
  const openaiSecret = process.env.CAROUSEL_STUDIO_FIXTURE_OPENAI ?? ''
  try {
    if (!anthropicSecret || !openaiSecret) {
      writeProbe(probeFile, { error: 'missing fixture secrets' })
      return
    }

    await win.webContents.executeJavaScript(
      `window.studio.me({ displayName: 'Trân' }).then(() => true)`,
    )
    const loaded = waitForLoad(win)
    win.webContents.reload()
    await loaded

    const formReady = await waitForSelector(win, '#anthropic-key')
    if (!formReady) {
      writeProbe(probeFile, { error: 'credential form did not appear' })
      return
    }

    const result = (await win.webContents.executeJavaScript(
      `(async () => {
        const anthropicField = document.getElementById('anthropic-key')
        const openaiField = document.getElementById('openai-key')
        const setValue = (field, value) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
          setter?.call(field, value)
          field.dispatchEvent(new Event('input', { bubbles: true }))
        }
        const saveButtons = () =>
          [...document.querySelectorAll('button')].filter(
            (button) => button.textContent === ${JSON.stringify('Lưu khóa')},
          )
        const waitUntil = async (predicate) => {
          const deadline = Date.now() + 8000
          while (Date.now() < deadline) {
            if (predicate()) return true
            await new Promise((resolve) => setTimeout(resolve, 50))
          }
          return false
        }
        setValue(anthropicField, ${JSON.stringify(anthropicSecret)})
        await waitUntil(() => saveButtons()[0] && !saveButtons()[0].disabled)
        saveButtons()[0]?.click()
        await waitUntil(() => document.getElementById('anthropic-key')?.value === '')
        const openaiFieldAfter = document.getElementById('openai-key')
        setValue(openaiFieldAfter, ${JSON.stringify(openaiSecret)})
        await waitUntil(() => saveButtons()[1] && !saveButtons()[1].disabled)
        saveButtons()[1]?.click()
        await waitUntil(() => document.getElementById('openai-key')?.value === '')
        const anthropic = await window.studio.credential({ provider: 'anthropic' })
        const openai = await window.studio.credential({ provider: 'openai' })
        return {
          anthropic,
          openai,
          anthropicFieldCleared: document.getElementById('anthropic-key')?.value === '',
          openaiFieldCleared: document.getElementById('openai-key')?.value === '',
          body: document.body.innerText || '',
        }
      })()`,
    )) as {
      anthropic: Record<string, unknown>
      openai: Record<string, unknown>
      anthropicFieldCleared: boolean
      openaiFieldCleared: boolean
      body: string
    }

    const userData = app.getPath('userData')
    const sqlitePath = join(userData, 'studio.sqlite')
    const encPath = credentialsPath(userData)
    writeProbe(probeFile, {
      anthropic: result.anthropic,
      openai: result.openai,
      anthropicKeys: Object.keys(result.anthropic).sort(),
      openaiKeys: Object.keys(result.openai).sort(),
      anthropicFieldCleared: result.anthropicFieldCleared,
      openaiFieldCleared: result.openaiFieldCleared,
      sqliteHasFixtureSecret:
        fileContains(sqlitePath, anthropicSecret) || fileContains(sqlitePath, openaiSecret),
      encHasFixtureSecret:
        fileContains(encPath, anthropicSecret) || fileContains(encPath, openaiSecret),
      bodyHasFixtureSecret:
        result.body.includes(anthropicSecret) || result.body.includes(openaiSecret),
      credentialsEncExists: existsSync(encPath),
    })
  } catch (error) {
    writeProbe(probeFile, {
      error: error instanceof Error ? error.message : String(error),
    })
  }
}
