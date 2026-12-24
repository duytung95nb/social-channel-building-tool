import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { loadLockImages, readBrief, type LoadedLock } from '../../spikes/ms0/brief.ts'
import { loadModelConfig, loadPromptTemplate } from '../../spikes/ms0/config.ts'
import { readProviderKeys } from '../../spikes/ms0/env.ts'
import type { FetchLike } from '../../spikes/ms0/http.ts'
import { REQUEST_SIZE, VAL04_BRIEF_IDS } from '../../spikes/ms0/paths.ts'
import { selectReferences } from '../../spikes/ms0/references.ts'
import { buildEditsForm, buildRenderPrompt, renderSlide } from '../../spikes/ms0/render.ts'
import { formatCliError, runRenderBrief, runScriptBrief, runVal03, runVal04 } from '../../spikes/ms0/run.ts'
import { generateScript } from '../../spikes/ms0/script.ts'

const root = join(import.meta.dirname, '../..')
const fixturesDir = join(root, 'spikes/ms0/fixtures')

const FAKE_ANTHROPIC = 'test-anthropic-key-not-a-real-secret'
const FAKE_OPENAI = 'test-openai-key-not-a-real-secret'

function validScript(slideCount = 2) {
  return {
    caption: 'Chú thích thử',
    slides: Array.from({ length: slideCount }, (_, index) => ({
      text: `Chữ ${index + 1}`,
      visual: `Hình ${index + 1}`,
      imagePrompt: `Prompt ${index + 1}`,
    })),
  }
}

async function jpegBytes(width: number, height: number): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 3, background: { r: 30, g: 120, b: 90 } },
  })
    .jpeg()
    .toBuffer()
}

async function writeLockFixtures(briefIds: string | string[]): Promise<string> {
  const ids = Array.isArray(briefIds) ? briefIds : [briefIds]
  const directory = mkdtempSync(join(tmpdir(), 'us04-locks-'))
  const bytes = await jpegBytes(64, 64)
  for (const briefId of ids) {
    const brief = readBrief(briefId, fixturesDir)
    for (const lock of brief.locks) {
      writeFileSync(join(directory, lock.filename), bytes)
    }
  }
  return directory
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('US-04 harness wiring with fake providers', () => {
  it('loads prompt template v1 and model config v1', () => {
    const prompt = loadPromptTemplate()
    const models = loadModelConfig()
    expect(prompt.version).toBe('v1')
    expect(prompt.body).toContain('kể chuyện về chủ đề')
    expect(models.script).toBe('claude-sonnet-5-5')
    expect(models.image).toBe('gpt-image-2.6-sunburst')
    expect(models.imageQuality).toBe('high')
  })

  it('reads keys from the environment and names a missing key without echoing a value', () => {
    expect(() => readProviderKeys({})).toThrow('Missing environment ANTHROPIC_API_KEY and OPENAI_API_KEY')
    const keys = readProviderKeys({
      ANTHROPIC_API_KEY: FAKE_ANTHROPIC,
      OPENAI_API_KEY: FAKE_OPENAI,
    })
    expect(keys.anthropicApiKey).toBe(FAKE_ANTHROPIC)
    expect(keys.openaiApiKey).toBe(FAKE_OPENAI)
  })

  it('redacts loaded key values from CLI error strings before print', () => {
    const keys = {
      anthropicApiKey: FAKE_ANTHROPIC,
      openaiApiKey: FAKE_OPENAI,
    }
    const printed = formatCliError(
      new Error(`provider rejected ${FAKE_ANTHROPIC} and ${FAKE_OPENAI}`),
      keys,
    )
    expect(printed).not.toContain(FAKE_ANTHROPIC)
    expect(printed).not.toContain(FAKE_OPENAI)
    expect(printed).toContain('[redacted]')
    expect(printed).toBe('provider rejected [redacted] and [redacted]')
  })

  it('requests structured JSON and repairs once with the validator error', async () => {
    const locksDir = await writeLockFixtures('01-sop-hair')
    const brief = readBrief('01-sop-hair', fixturesDir)
    const locks = loadLockImages(brief, locksDir)
    const bodies: unknown[] = []
    let calls = 0
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe('https://api.anthropic.com/v1/messages')
      const payload = JSON.parse(String(init?.body)) as {
        model: string
        tools: Array<{
          name: string
          input_schema: {
            required: string[]
            properties: { slides: { items: { required: string[] } } }
          }
        }>
        tool_choice?: unknown
        messages: Array<{ role: string; content: unknown }>
      }
      bodies.push(payload)
      expect(payload.model).toBe('claude-sonnet-5-5')
      expect(payload.tools[0].name).toBe('carousel_script')
      expect(payload.tools[0].input_schema.required).toEqual(['caption', 'slides'])
      expect(payload.tools[0].input_schema.properties.slides.items.required).toEqual([
        'text',
        'visual',
        'imagePrompt',
      ])
      expect(payload.tool_choice).toBeUndefined()
      calls += 1
      if (calls === 1) {
        return jsonResponse({
          content: [{ type: 'tool_use', id: 'toolu_script_1', name: 'carousel_script', input: validScript(1) }],
        })
      }
      const repair = payload.messages.at(-1) as {
        role: string
        content: Array<{ type: string; tool_use_id?: string; content?: string }>
      }
      expect(repair.role).toBe('user')
      expect(repair.content[0]?.type).toBe('tool_result')
      expect(repair.content[0]?.tool_use_id).toBe('toolu_script_1')
      expect(JSON.stringify(repair)).toContain('outside the 2–20 guard')
      return jsonResponse({
        content: [{ type: 'tool_use', id: 'toolu_script_2', name: 'carousel_script', input: validScript(2) }],
      })
    }

    const result = await generateScript({
      apiKey: FAKE_ANTHROPIC,
      model: 'claude-sonnet-5-5',
      system: loadPromptTemplate().body,
      brief,
      locks,
      fetchImpl,
    })

    expect(calls).toBe(2)
    expect(result.repaired).toBe(true)
    expect(result.script.slides).toHaveLength(2)
    expect(bodies).toHaveLength(2)
  })

  it('does not repair a valid first script reply', async () => {
    const locksDir = await writeLockFixtures('02-non-hair-care')
    const brief = readBrief('02-non-hair-care', fixturesDir)
    let calls = 0
    const fetchImpl: FetchLike = async () => {
      calls += 1
      return jsonResponse({
        content: [{ type: 'tool_use', name: 'carousel_script', input: validScript(3) }],
      })
    }
    const result = await generateScript({
      apiKey: FAKE_ANTHROPIC,
      model: 'claude-sonnet-5-5',
      system: 'system',
      brief,
      locks: loadLockImages(brief, locksDir),
      fetchImpl,
    })
    expect(calls).toBe(1)
    expect(result.repaired).toBe(false)
    expect(result.script.slides).toHaveLength(3)
  })

  it('accepts a structured JSON text reply when the model does not use the tool', async () => {
    const locksDir = await writeLockFixtures('01-sop-hair')
    const brief = readBrief('01-sop-hair', fixturesDir)
    const fetchImpl: FetchLike = async () =>
      jsonResponse({
        content: [{ type: 'text', text: JSON.stringify(validScript(2)) }],
      })
    const result = await generateScript({
      apiKey: FAKE_ANTHROPIC,
      model: 'claude-sonnet-5-5',
      system: 'system',
      brief,
      locks: loadLockImages(brief, locksDir),
      fetchImpl,
    })
    expect(result.repaired).toBe(false)
    expect(result.script.slides).toHaveLength(2)
    expect(result.script.caption).toBe('Chú thích thử')
  })

  it('repairs an invalid text-only first reply with one string user message', async () => {
    const locksDir = await writeLockFixtures('01-sop-hair')
    const brief = readBrief('01-sop-hair', fixturesDir)
    let calls = 0
    const fetchImpl: FetchLike = async (_url, init) => {
      const payload = JSON.parse(String(init?.body)) as {
        messages: Array<{ role: string; content: unknown }>
      }
      calls += 1
      if (calls === 1) {
        return jsonResponse({
          content: [{ type: 'text', text: JSON.stringify(validScript(1)) }],
        })
      }
      expect(payload.messages).toHaveLength(3)
      expect(payload.messages[1]?.role).toBe('assistant')
      expect(typeof payload.messages[1]?.content).toBe('string')
      const repair = payload.messages.at(-1) as { role: string; content: unknown }
      expect(repair.role).toBe('user')
      expect(typeof repair.content).toBe('string')
      expect(String(repair.content)).toContain('outside the 2–20 guard')
      return jsonResponse({
        content: [{ type: 'text', text: JSON.stringify(validScript(2)) }],
      })
    }
    const result = await generateScript({
      apiKey: FAKE_ANTHROPIC,
      model: 'claude-sonnet-5-5',
      system: 'system',
      brief,
      locks: loadLockImages(brief, locksDir),
      fetchImpl,
    })
    expect(calls).toBe(2)
    expect(result.repaired).toBe(true)
    expect(result.script.slides).toHaveLength(2)
  })

  it('stops after one failed repair and does not make a third script call', async () => {
    const locksDir = await writeLockFixtures('01-sop-hair')
    const brief = readBrief('01-sop-hair', fixturesDir)
    let calls = 0
    const fetchImpl: FetchLike = async () => {
      calls += 1
      return jsonResponse({
        content: [
          {
            type: 'tool_use',
            id: `toolu_script_${calls}`,
            name: 'carousel_script',
            input: validScript(1),
          },
        ],
      })
    }
    await expect(
      generateScript({
        apiKey: FAKE_ANTHROPIC,
        model: 'claude-sonnet-5-5',
        system: 'system',
        brief,
        locks: loadLockImages(brief, locksDir),
        fetchImpl,
      }),
    ).rejects.toThrow('Script repair failed')
    expect(calls).toBe(2)
  })

  it('posts /v1/images/edits with at most 16 references and size 1152x2048', async () => {
    const source = await jpegBytes(1152, 2048)
    const locks: LoadedLock[] = Array.from({ length: 20 }, (_, index) => ({
      role: index === 0 ? 'pack' : index < 8 ? 'label' : index < 16 ? 'face' : 'style',
      filename: `lock-${index}.jpg`,
      path: `lock-${index}.jpg`,
      bytes: source,
      mediaType: 'image/jpeg',
    }))
    const selected = selectReferences(locks)
    expect(selected.ok).toBe(true)
    if (selected.ok) {
      expect(selected.references).toHaveLength(16)
      expect(selected.references[0].role).toBe('pack')
      expect(selected.references.some((lock) => lock.role === 'style')).toBe(false)
    }

    let captured: FormData | undefined
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe('https://api.openai.com/v1/images/edits')
      expect(init?.method).toBe('POST')
      captured = init?.body as FormData
      return jsonResponse({ data: [{ b64_json: source.toString('base64') }] })
    }

    const rendered = await renderSlide({
      apiKey: FAKE_OPENAI,
      model: 'gpt-image-2.6-sunburst',
      quality: 'high',
      slide: validScript(2).slides[0],
      index: 1,
      locks,
      fetchImpl,
    })

    expect(captured).toBeInstanceOf(FormData)
    expect(captured?.get('size')).toBe(REQUEST_SIZE)
    expect(captured?.get('model')).toBe('gpt-image-2.6-sunburst')
    expect(captured?.get('quality')).toBe('high')
    expect(captured?.getAll('image[]')).toHaveLength(16)
    expect(rendered.width).toBe(1080)
    expect(rendered.height).toBe(1920)
    expect(rendered.byteSize).toBeGreaterThan(0)
    expect(rendered.latencyMs).toBeGreaterThanOrEqual(0)
    expect(rendered.referenceFilenames).not.toContain('slide-1.jpg')
  })

  it('renders later slides from lock images and does not attach slide 1', async () => {
    const locksDirectory = await writeLockFixtures('01-sop-hair')
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us04-anchor-'))
    const source = await jpegBytes(1152, 2048)
    const brief = readBrief('01-sop-hair', fixturesDir)
    const lockNames = brief.locks.map((lock) => lock.filename)
    const requestNames: string[][] = []
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe('https://api.openai.com/v1/images/edits')
      const form = init?.body as FormData
      const names = form.getAll('image[]').map((part) => (part instanceof File ? part.name : ''))
      requestNames.push(names)
      return jsonResponse({ data: [{ b64_json: source.toString('base64') }] })
    }

    const metrics = await runRenderBrief({
      brief,
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: FAKE_OPENAI },
      fetchImpl,
      locksDirectory,
      destinationRoot,
      script: validScript(2),
    })

    expect(metrics).toHaveLength(2)
    expect(requestNames).toHaveLength(2)
    expect(requestNames[0]).toEqual(lockNames)
    expect(requestNames[1]).toEqual(lockNames)
    expect(requestNames.flat()).not.toContain('01.jpg')
    expect(requestNames.flat()).not.toContain('02.jpg')
  })

  it('reuses a VAL-03 script for VAL-04 and does not call Anthropic again', async () => {
    const locksDirectory = await writeLockFixtures('01-sop-hair')
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us04-reuse-'))
    const source = await jpegBytes(1152, 2048)
    mkdirSync(join(destinationRoot, 'val-03', '01-sop-hair'), { recursive: true })
    writeFileSync(
      join(destinationRoot, 'val-03', '01-sop-hair', 'script.json'),
      `${JSON.stringify(validScript(2), null, 2)}\n`,
    )
    const urls: string[] = []
    const fetchImpl: FetchLike = async (url) => {
      urls.push(url)
      if (url.includes('anthropic.com')) {
        throw new Error('VAL-04 reused a VAL-03 script and must not call Anthropic.')
      }
      return jsonResponse({ data: [{ b64_json: source.toString('base64') }] })
    }

    const metrics = await runVal04({
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: FAKE_OPENAI },
      fetchImpl,
      locksDirectory,
      fixturesDirectory: fixturesDir,
      destinationRoot,
      briefIds: ['01-sop-hair'],
    })

    expect(metrics).toHaveLength(2)
    expect(urls.every((url) => url.includes('/v1/images/edits'))).toBe(true)
    expect(urls).toHaveLength(2)
  })

  it('reuses finished 1080x1920 slides and retries a failed render once', async () => {
    const locksDirectory = await writeLockFixtures('01-sop-hair')
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us04-resume-'))
    const source = await jpegBytes(1152, 2048)
    const finished = await sharp({
      create: { width: 1080, height: 1920, channels: 3, background: { r: 12, g: 80, b: 40 } },
    })
      .jpeg()
      .toBuffer()
    mkdirSync(join(destinationRoot, 'val-03', '01-sop-hair'), { recursive: true })
    mkdirSync(join(destinationRoot, 'val-04', '01-sop-hair', 'slides'), { recursive: true })
    writeFileSync(
      join(destinationRoot, 'val-03', '01-sop-hair', 'script.json'),
      `${JSON.stringify(validScript(2), null, 2)}\n`,
    )
    writeFileSync(join(destinationRoot, 'val-04', '01-sop-hair', 'slides', '01.jpg'), finished)

    let calls = 0
    const fetchImpl: FetchLike = async (url) => {
      expect(url).toBe('https://api.openai.com/v1/images/edits')
      calls += 1
      if (calls === 1) {
        return jsonResponse({ error: { message: 'temporary render failure' } }, 500)
      }
      return jsonResponse({ data: [{ b64_json: source.toString('base64') }] })
    }

    const metrics = await runRenderBrief({
      brief: readBrief('01-sop-hair', fixturesDir),
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: FAKE_OPENAI },
      fetchImpl,
      locksDirectory,
      destinationRoot,
    })

    expect(calls).toBe(2)
    expect(metrics).toHaveLength(2)
    expect(metrics[0].latencyMs).toBe(0)
    expect(metrics[0].width).toBe(1080)
    expect(metrics[1].width).toBe(1080)
    expect(metrics[1].height).toBe(1920)
  })

  it('puts Vietnamese slide text in the image prompt and does not overlay text in code', () => {
    const prompt = buildRenderPrompt({
      text: 'Giữ tóc chắc từ gốc',
      visual: 'Cận cảnh mái tóc',
      imagePrompt: 'Chân dung dọc với sản phẩm',
    })
    expect(prompt).toContain('Giữ tóc chắc từ gốc')
    expect(prompt).toContain('Chân dung dọc với sản phẩm')
    const renderSource = readFileSync(join(root, 'spikes/ms0/render.ts'), 'utf8')
    const resizeSource = readFileSync(join(root, 'spikes/ms0/resize.ts'), 'utf8')
    expect(renderSource).not.toMatch(/composite\(|fillText|text overlay/i)
    expect(resizeSource).not.toMatch(/composite\(|fillText/)
  })

  it('rejects a brief when the pack lock cannot be kept', () => {
    const locks: LoadedLock[] = Array.from({ length: 17 }, (_, index) => ({
      role: index === 16 ? 'pack' : 'style',
      filename: `lock-${index}.jpg`,
      path: `lock-${index}.jpg`,
      bytes: Buffer.from('x'),
      mediaType: 'image/jpeg',
    }))
    const rankedWithoutPackFirst = selectReferences(
      locks.map((lock, index) => (index === 16 ? lock : { ...lock, role: 'style' as const })),
      16,
    )
    expect(rankedWithoutPackFirst.ok).toBe(true)
    const missing = selectReferences(locks.filter((lock) => lock.role !== 'pack'))
    expect(missing.ok).toBe(false)
  })

  it('writes VAL-03 script JSON and VAL-04 JPEGs from fake provider replies', async () => {
    const locksDirectory = await writeLockFixtures('01-sop-hair')
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us04-out-'))
    const source = await jpegBytes(1152, 2048)
    const fetchImpl: FetchLike = async (url) => {
      if (url.includes('anthropic.com')) {
        return jsonResponse({
          content: [{ type: 'tool_use', name: 'carousel_script', input: validScript(2) }],
        })
      }
      if (url.includes('/v1/images/edits')) {
        return jsonResponse({ data: [{ b64_json: source.toString('base64') }] })
      }
      throw new Error(`Unexpected URL ${url}`)
    }

    const scriptRecord = await runScriptBrief({
      brief: readBrief('01-sop-hair', fixturesDir),
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: FAKE_OPENAI },
      fetchImpl,
      locksDirectory,
      destinationRoot,
    })
    expect(scriptRecord.slideCount).toBe(2)
    const scriptPath = join(destinationRoot, 'val-03', '01-sop-hair', 'script.json')
    expect(JSON.parse(readFileSync(scriptPath, 'utf8')).slides).toHaveLength(2)

    const metrics = await runRenderBrief({
      brief: readBrief('01-sop-hair', fixturesDir),
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: FAKE_OPENAI },
      fetchImpl,
      locksDirectory,
      destinationRoot,
      script: validScript(2),
    })
    expect(metrics).toHaveLength(2)
    expect(metrics[0].width).toBe(1080)
    expect(metrics[0].height).toBe(1920)
    const slide = readFileSync(join(destinationRoot, 'val-04', '01-sop-hair', 'slides', '01.jpg'))
    const metadata = await sharp(slide).metadata()
    expect(metadata.format).toBe('jpeg')
    expect(metadata.width).toBe(1080)
    expect(metadata.height).toBe(1920)
    expect(readdirSync(join(destinationRoot, 'val-04', '01-sop-hair')).includes('contact-sheet.jpg')).toBe(
      true,
    )
    const written = readFileSync(scriptPath, 'utf8') + JSON.stringify(metrics)
    expect(written).not.toContain(FAKE_ANTHROPIC)
    expect(written).not.toContain(FAKE_OPENAI)
  })

  it('runs the VAL-03 loop over fixture ids with a fake Anthropic reply', async () => {
    const locksDirectory = await writeLockFixtures(['01-sop-hair', '02-non-hair-care'])
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us04-val03-'))
    mkdirSync(destinationRoot, { recursive: true })
    const records = await runVal03({
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: FAKE_OPENAI },
      fetchImpl: async () =>
        jsonResponse({
          content: [{ type: 'tool_use', name: 'carousel_script', input: validScript(2) }],
        }),
      locksDirectory,
      fixturesDirectory: fixturesDir,
      destinationRoot,
      briefIds: ['01-sop-hair', '02-non-hair-care'],
    })
    expect(records.map((record) => record.briefId)).toEqual(['01-sop-hair', '02-non-hair-care'])
  })

  it('names the nine VAL-04 briefs as 3 products by 3 characters', () => {
    const pairs = VAL04_BRIEF_IDS.map((id) => {
      const brief = readBrief(id, fixturesDir)
      return `${brief.product.name}×${brief.character.name}`
    })
    expect(new Set(pairs).size).toBe(9)
    expect(pairs).toContain('Dầu gội phục hồi×Mai')
    expect(pairs).toContain('Serum dưỡng tóc×Linh')
    expect(pairs).toContain('Kem chống nắng×Hà')
  })

  it('keeps generated spike output out of git', () => {
    const gitignore = readFileSync(join(root, '.gitignore'), 'utf8')
    expect(gitignore).toContain('spikes/ms0/output/')
    const ignored = execFileSync('git', ['check-ignore', '-v', 'spikes/ms0/output/val-03/summary.json'], {
      cwd: root,
      encoding: 'utf8',
    })
    expect(ignored).toContain('spikes/ms0/output/')
  })

  it('keeps app source from importing spikes/ms0', () => {
    const srcFiles: string[] = []
    const walk = (directory: string) => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name)
        if (entry.isDirectory()) walk(path)
        else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) srcFiles.push(path)
      }
    }
    walk(join(root, 'src'))
    expect(srcFiles.length).toBeGreaterThan(0)
    for (const path of srcFiles) {
      expect(readFileSync(path, 'utf8')).not.toContain('spikes/ms0')
    }
  })
})

describe('US-04 edits form', () => {
  it('requests 1152x2048 on the multipart body', async () => {
    const bytes = await jpegBytes(32, 32)
    const form = buildEditsForm({
      model: 'gpt-image-2.6-sunburst',
      quality: 'high',
      prompt: 'prompt',
      references: [
        {
          role: 'pack',
          filename: 'product-1-pack.jpg',
          path: 'product-1-pack.jpg',
          bytes,
          mediaType: 'image/jpeg',
        },
      ],
    })
    expect(form.get('size')).toBe('1152x2048')
    expect(form.getAll('image[]')).toHaveLength(1)
  })
})
