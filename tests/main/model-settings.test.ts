import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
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
import { readMeFromArgs } from '../../src/main/first-launch'
import { defaultModelConfig } from '../../src/main/model-config'
import {
  currentModelConfig,
  updateModelSettings,
  updateModelSettingsFromArgs,
} from '../../src/main/model-settings'
import { createProfile } from '../../src/main/profile'
import {
  IMAGE_QUALITY_LEVELS,
  modelChoicesFromDefaults,
  resolveModelConfig,
} from '../../src/shared/model-settings'
import strings from '../../src/shared/locales/vi.json'

const root = join(import.meta.dirname, '../..')
const defaults = {
  script: 'claude-sonnet-5-5',
  rewritePrompts: 'claude-sonnet-5-5',
  image: 'gpt-image-2.6-sunburst',
  imageQuality: 'high',
}

describe('per-step model settings', () => {
  let tempDir: string

  beforeEach(() => {
    closeDb()
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-model-settings-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
  })

  afterEach(() => {
    closeDb()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('prefills me from the US-06 versioned defaults', () => {
    expect(defaultModelConfig()).toEqual(defaults)
    const before = readMeFromArgs([])
    expect(before.profile).toBeNull()
    expect(before.modelConfig).toEqual(defaults)
    expect(before.modelChoices).toEqual(modelChoicesFromDefaults(defaults))

    const created = createProfile('Trân')
    expect(created.ok).toBe(true)
    const row = getDb().prepare('SELECT modelConfig FROM profile').get() as { modelConfig: string }
    expect(JSON.parse(row.modelConfig)).toEqual(defaults)

    const me = readMeFromArgs([])
    expect(me.modelConfig).toEqual(defaults)
    expect(me.profile?.displayName).toBe('Trân')
  })

  it('treats an empty stored config as the versioned defaults', () => {
    createProfile('Trân')
    getDb().prepare('UPDATE profile SET modelConfig = ?').run('{}')
    expect(currentModelConfig()).toEqual(defaults)
    expect(resolveModelConfig('{}', defaults)).toEqual(defaults)
    expect(readMeFromArgs([]).modelConfig).toEqual(defaults)
  })

  it('writes the four fields on the profile and leaves an existing job row untouched', () => {
    createProfile('Trân')
    const jobModels = JSON.stringify({
      script: 'claude-sonnet-5-5',
      rewritePrompts: 'claude-sonnet-5-5',
      image: 'gpt-image-2.6-sunburst',
      imageQuality: 'high',
    })
    getDb()
      .prepare(
        `INSERT INTO jobs (
           id, ownerId, format, state, version, idempotencyKey, acceptedAt, createdAt, updatedAt,
           brief, snapshot, billing, promptTemplateVersion, models, script, slides, runs, actions, output
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        'job-1',
        'owner-1',
        'carousel',
        'briefed',
        1,
        'model-settings-job',
        null,
        '2027-01-02T00:00:00.000Z',
        '2027-01-02T00:00:00.000Z',
        '{}',
        '{}',
        '{}',
        '',
        jobModels,
        '{}',
        '[]',
        '{}',
        '[]',
        '{}',
      )

    const updated = updateModelSettings({
      script: 'claude-opus-5-5',
      rewritePrompts: 'claude-fable-5-2',
      image: 'gpt-image-2.6-sunburst',
      imageQuality: 'medium',
    })
    expect(updated.message).toBeUndefined()
    expect(updated.modelConfig).toEqual({
      script: 'claude-opus-5-5',
      rewritePrompts: 'claude-fable-5-2',
      image: 'gpt-image-2.6-sunburst',
      imageQuality: 'medium',
    })

    const profile = getDb().prepare('SELECT modelConfig FROM profile').get() as { modelConfig: string }
    expect(JSON.parse(profile.modelConfig)).toEqual(updated.modelConfig)
    expect(readMeFromArgs([]).modelConfig).toEqual(updated.modelConfig)

    const job = getDb().prepare('SELECT id, models FROM jobs').get() as { id: string; models: string }
    expect(job).toEqual({ id: 'job-1', models: jobModels })
  })

  it('rejects a value outside the allowed set and does not write the profile', () => {
    createProfile('Trân')
    const before = getDb().prepare('SELECT modelConfig FROM profile').get() as { modelConfig: string }

    const rejected = updateModelSettingsFromArgs([
      {
        script: 'not-a-model',
        rewritePrompts: 'claude-sonnet-5-5',
        image: 'gpt-image-2.6-sunburst',
        imageQuality: 'high',
      },
    ])
    expect(rejected.message).toBe(strings.errors.model_settings_invalid)
    expect(rejected.modelConfig).toEqual(defaults)
    const after = getDb().prepare('SELECT modelConfig FROM profile').get() as { modelConfig: string }
    expect(after.modelConfig).toBe(before.modelConfig)

    const missingQuality = updateModelSettings({
      script: 'claude-sonnet-5-5',
      rewritePrompts: 'claude-sonnet-5-5',
      image: 'gpt-image-2.6-sunburst',
      imageQuality: 'ultra',
    })
    expect(missingQuality.message).toBe(strings.errors.model_settings_invalid)
    expect(IMAGE_QUALITY_LEVELS).toContain('high')
  })

  it('refuses an update before a profile exists', () => {
    const result = updateModelSettings({
      script: 'claude-sonnet-5-5',
      rewritePrompts: 'claude-sonnet-5-5',
      image: 'gpt-image-2.6-sunburst',
      imageQuality: 'high',
    })
    expect(result.message).toBe(strings.errors.model_settings_profile_required)
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM profile').get()).toEqual({ count: 0 })
  })

  it('keeps Cài đặt model labels in the Vietnamese resource and does not snapshot a job', () => {
    const appSource = readFileSync(join(root, 'src/renderer/src/App.tsx'), 'utf8')
    const main = readFileSync(join(root, 'src/main/model-settings.ts'), 'utf8')
    expect(strings.modelSettings.scriptLabel).toBe('Mô hình viết kịch bản')
    expect(strings.modelSettings.rewritePromptsLabel).toBe('Mô hình viết lại prompt')
    expect(strings.modelSettings.imageLabel).toBe('Mô hình tạo ảnh')
    expect(strings.modelSettings.imageQualityLabel).toBe('Chất lượng ảnh')
    expect(appSource).toContain("t('modelSettings.scriptLabel')")
    expect(appSource).toContain("t('modelSettings.rewritePromptsLabel')")
    expect(appSource).toContain("t('modelSettings.imageLabel')")
    expect(appSource).toContain("t('modelSettings.imageQualityLabel')")
    expect(appSource).toContain('window.studio.updateModelSettings')
    expect(appSource).not.toContain('Mô hình viết kịch bản')
    expect(main).not.toMatch(/\bjobs\b/)
    expect(main).not.toMatch(/anthropic|openai|fetch\(/i)
  })
})
