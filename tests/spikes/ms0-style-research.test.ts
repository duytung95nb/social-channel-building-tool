import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { FetchLike } from '../../spikes/ms0/http.ts'
import { attachDownloadedPosts } from '../../spikes/ms0/style-research-attach.ts'
import {
  fixtureAttachCandidates,
  generateFixtureFrame,
  loadFixturePosts,
  readStyleResearchFixtures,
} from '../../spikes/ms0/style-research-fixtures.ts'
import { runStyleResearch, runVal17Harness } from '../../spikes/ms0/style-research-run.ts'
import { writeStylePrompt } from '../../spikes/ms0/style-prompt.ts'
import {
  countWords,
  DEFAULT_CRITERIA,
  parseStylePromptJson,
  STYLE_PROMPT_MODEL,
} from '../../spikes/ms0/style-prompt-json.ts'
import {
  muxMjpegVideo,
  takeStillFramesFromVideo,
} from '../../spikes/ms0/style-research-video.ts'

const root = join(import.meta.dirname, '../..')
const FAKE_ANTHROPIC = 'test-anthropic-key-not-a-real-secret'
const FORBIDDEN_MODELS = [
  'claude-sonnet-5-5',
  'claude-opus-5-6',
  'claude-fable-5-2',
  'gpt-image-2.6-sunburst',
]

function words(count: number, token = 'style'): string {
  return Array.from({ length: count }, () => token).join(' ')
}

function validPrompt(wordCount = 220) {
  return {
    criteria: Object.fromEntries(DEFAULT_CRITERIA.map((criterion) => [criterion.name, words(wordCount)])),
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

function walkFiles(directory: string): string[] {
  const found: string[] = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) found.push(...walkFiles(path))
    else found.push(path)
  }
  return found
}

describe('US-51 attach downloaded posts', () => {
  it('attaches nothing from a URL alone and fetches no URL', () => {
    const attached = attachDownloadedPosts([
      { url: 'https://www.douyin.com/video/1' },
      { url: 'https://www.tiktok.com/@channel/video/2' },
      { url: 'https://www.xiaohongshu.com/explore/3', files: [] },
    ])
    expect(attached).toEqual([])
  })

  it('attaches fixture clips and carousels and does not cap post count', () => {
    const fixtures = readStyleResearchFixtures()
    const three = attachDownloadedPosts(fixtureAttachCandidates(fixtures).slice(0, 3))
    const four = attachDownloadedPosts(fixtureAttachCandidates(fixtures).slice(0, 4))
    expect(three).toHaveLength(3)
    expect(four).toHaveLength(4)
    expect(four.map((post) => post.kind)).toEqual(['clip', 'carousel', 'clip', 'carousel'])
    expect(four[0]?.heldAsVideo).toBe(true)
    expect(four[0]?.files.map((file) => file.filename)).toEqual(['clip-phone-pour.mp4'])
  })

  it('accepts png, jpeg, and webp slides or frames, and mp4, mov, or webm clips', () => {
    const attached = attachDownloadedPosts([
      {
        id: 'carousel-png',
        kind: 'carousel',
        caption: 'png slides',
        files: [{ filename: 'slide-01.png' }, { filename: 'slide-02.jpeg' }, { filename: 'slide-03.webp' }],
      },
      { id: 'clip-jpg', kind: 'clip', caption: 'jpeg frame', files: [{ filename: 'frame.jpg' }] },
      { id: 'clip-mp4', kind: 'clip', caption: 'mp4 clip', files: [{ filename: 'clip.mp4' }] },
      { id: 'clip-mov', kind: 'clip', caption: 'mov clip', files: [{ filename: 'clip.mov' }] },
      { id: 'clip-webm', kind: 'clip', caption: 'webm clip', files: [{ filename: 'clip.webm' }] },
    ])
    expect(attached.map((post) => post.id)).toEqual([
      'carousel-png',
      'clip-jpg',
      'clip-mp4',
      'clip-mov',
      'clip-webm',
    ])
    expect(attached[0]?.files.map((file) => file.mediaType)).toEqual([
      'image/png',
      'image/jpeg',
      'image/webp',
    ])
    expect(attached.slice(2).every((post) => post.heldAsVideo)).toBe(true)
  })

  it('attaches nothing from an unsupported file or a carousel video', () => {
    expect(
      attachDownloadedPosts([
        { id: 'gif', kind: 'clip', files: [{ filename: 'clip.gif' }] },
        { id: 'carousel-video', kind: 'carousel', files: [{ filename: 'slides.mp4' }] },
      ]),
    ).toEqual([])
  })

  it('attaches files even when a URL is also present, and still does not fetch', () => {
    const attached = attachDownloadedPosts([
      {
        id: 'clip-phone-pour',
        kind: 'clip',
        caption: 'caption',
        url: 'https://example.invalid/kept-as-text',
        files: [{ filename: 'clip-phone-pour-01.jpg' }],
      },
    ])
    expect(attached).toHaveLength(1)
    expect(attached[0]?.url).toBe('https://example.invalid/kept-as-text')
  })
})

describe('US-51 local still frames', () => {
  it('takes jpeg still frames from a local mp4 or mov clip without ffmpeg', async () => {
    const first = await generateFixtureFrame('clip-01.jpg', 1)
    const second = await generateFixtureFrame('clip-02.png', 2)
    for (const container of ['mp4', 'mov'] as const) {
      const video = await muxMjpegVideo([first.bytes, second.bytes], container)
      const frames = takeStillFramesFromVideo({
        filename: `clip-phone-pour.${container}`,
        bytes: video,
      })
      expect(frames).toHaveLength(2)
      expect(frames.every((frame) => frame.mediaType === 'image/jpeg')).toBe(true)
      expect(frames[0]?.bytes.subarray(0, 2).equals(Buffer.from([0xff, 0xd8]))).toBe(true)
    }
  })

  it('loads a fixture video clip as still frames, not as a native video file', async () => {
    const loaded = await loadFixturePosts()
    const clip = loaded.find((post) => post.id === 'clip-phone-pour')
    expect(clip?.usedStillFrames).toBe(true)
    expect(clip?.videoBytes?.byteLength).toBeGreaterThan(0)
    expect(clip?.loadedFrames.length).toBeGreaterThan(0)
    expect(clip?.loadedFrames.every((frame) => frame.mediaType.startsWith('image/'))).toBe(true)
    expect(clip?.loadedFrames.some((frame) => frame.filename.endsWith('.mp4'))).toBe(false)
  })

  it('does not take still frames from a webm payload that has no JPEG frames', () => {
    expect(() =>
      takeStillFramesFromVideo({
        filename: 'clip.webm',
        bytes: Buffer.from('webm-not-a-real-container-without-jpeg-frames'),
      }),
    ).toThrow('Could not take still frames from clip.webm.')
  })

  it('documents attach of webm and still frames from generated Motion JPEG mp4 and mov fixtures', () => {
    const readme = readFileSync(join(root, 'spikes/ms0/README.md'), 'utf8')
    expect(readme).toMatch(/webm/)
    expect(readme).toMatch(/Motion JPEG/)
    expect(readme).toMatch(/`mp4` and `mov`/)
    expect(readme).not.toMatch(/`mp4`, `mov`, or `webm` file; the harness takes still frames locally/)
  })
})

describe('US-51 style-prompt JSON guard', () => {
  it('accepts seven default criteria at 200 to 300 words', () => {
    const parsed = parseStylePromptJson(JSON.stringify(validPrompt(200)))
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(Object.keys(parsed.prompt.criteria)).toEqual(DEFAULT_CRITERIA.map((criterion) => criterion.name))
      expect(countWords(parsed.prompt.criteria['Camera & POV'])).toBe(200)
    }
    expect(parseStylePromptJson(JSON.stringify(validPrompt(300))).ok).toBe(true)
  })

  it('accepts criteria returned as a named list', () => {
    const listed = {
      criteria: DEFAULT_CRITERIA.map((criterion) => ({
        name: criterion.name,
        text: words(220),
      })),
    }
    expect(parseStylePromptJson(JSON.stringify(listed)).ok).toBe(true)
  })

  it('rejects a missing criterion and a section outside 200 to 300 words', () => {
    const missing = validPrompt(220)
    delete missing.criteria['Native editing']
    expect(parseStylePromptJson(JSON.stringify(missing)).ok).toBe(false)

    const short = validPrompt(220)
    short.criteria['Camera & POV'] = words(199)
    const shortParsed = parseStylePromptJson(JSON.stringify(short))
    expect(shortParsed.ok).toBe(false)
    if (!shortParsed.ok) expect(shortParsed.error).toContain('200 to 300 words')

    const twoShort = validPrompt(220)
    twoShort.criteria['Camera & POV'] = words(188)
    twoShort.criteria['Native editing'] = words(191)
    const twoShortParsed = parseStylePromptJson(JSON.stringify(twoShort))
    expect(twoShortParsed.ok).toBe(false)
    if (!twoShortParsed.ok) {
      expect(twoShortParsed.error).toContain('Camera & POV has 188 words')
      expect(twoShortParsed.error).toContain('Native editing has 191 words')
    }

    const long = validPrompt(220)
    long.criteria['Native editing'] = words(301)
    expect(parseStylePromptJson(JSON.stringify(long)).ok).toBe(false)
  })
})

describe('US-51 style-prompt call with fake Anthropic', () => {
  it('writes one prompt per attached post with claude-haiku-5-5 and the D-50 explanations', async () => {
    const fixtures = readStyleResearchFixtures()
    const loaded = await loadFixturePosts(fixtures)
    const attached = attachDownloadedPosts(fixtureAttachCandidates(fixtures).slice(0, 3))
    const bodies: Array<{ model: string; messages: unknown }> = []
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe('https://api.anthropic.com/v1/messages')
      const payload = JSON.parse(String(init?.body)) as { model: string; messages: unknown }
      bodies.push(payload)
      expect(payload.model).toBe(STYLE_PROMPT_MODEL)
      for (const forbidden of FORBIDDEN_MODELS) {
        expect(JSON.stringify(payload)).not.toContain(forbidden)
      }
      return jsonResponse({
        content: [{ type: 'tool_use', id: `toolu_${bodies.length}`, name: 'style_prompt', input: validPrompt() }],
      })
    }

    const destinationRoot = mkdtempSync(join(tmpdir(), 'us51-three-'))
    const record = await runStyleResearch({
      runId: 'three-post',
      candidates: fixtureAttachCandidates(fixtures).slice(0, 3),
      loadedPosts: loaded,
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: '' },
      fetchImpl,
      destinationRoot,
    })

    expect(attached).toHaveLength(3)
    expect(bodies).toHaveLength(3)
    expect(record.promptCount).toBe(3)
    expect(record.writes.every((write) => write.model === STYLE_PROMPT_MODEL)).toBe(true)

    for (const [index, body] of bodies.entries()) {
      const text = JSON.stringify(body.messages)
      expect(text).toContain(attached[index]?.id)
      expect(text).toContain(attached[index]?.caption)
      expect(text).toContain('"type":"image"')
      expect(text).not.toContain('video/mp4')
      expect(text).not.toContain('video/quicktime')
      expect(text).not.toContain('video/webm')
      for (const criterion of DEFAULT_CRITERIA) {
        expect(text).toContain(criterion.name)
        expect(text).toContain(criterion.explanation)
      }
      for (const other of attached.filter((_, otherIndex) => otherIndex !== index)) {
        expect(text).not.toContain(other.caption)
      }
    }
    expect(record.writes.find((write) => write.postId === 'clip-phone-pour')?.usedStillFrames).toBe(true)
    expect(record.writes.find((write) => write.postId === 'clip-product-only')?.usedStillFrames).toBe(false)
  })

  it('writes four prompts for four attached posts and does not reject the run', async () => {
    const fixtures = readStyleResearchFixtures()
    const loaded = await loadFixturePosts(fixtures)
    let calls = 0
    const fetchImpl: FetchLike = async (_url, init) => {
      const payload = JSON.parse(String(init?.body)) as { model: string }
      expect(payload.model).toBe('claude-haiku-5-5')
      calls += 1
      return jsonResponse({
        content: [{ type: 'tool_use', name: 'style_prompt', input: validPrompt(250) }],
      })
    }
    const record = await runStyleResearch({
      runId: 'four-post',
      candidates: fixtureAttachCandidates(fixtures).slice(0, 4),
      loadedPosts: loaded,
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: '' },
      fetchImpl,
      destinationRoot: mkdtempSync(join(tmpdir(), 'us51-four-')),
    })
    expect(calls).toBe(4)
    expect(record.attachedCount).toBe(4)
    expect(record.promptCount).toBe(4)
  })

  it('writes no prompt when no post is attached, including a URL-only run', async () => {
    let calls = 0
    const fetchImpl: FetchLike = async () => {
      calls += 1
      return jsonResponse({ content: [] })
    }
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us51-empty-'))
    const empty = await runStyleResearch({
      runId: 'empty',
      candidates: [],
      fetchImpl,
      destinationRoot,
    })
    const urlOnly = await runStyleResearch({
      runId: 'url-only',
      candidates: [{ url: 'https://www.tiktok.com/@channel/video/1' }],
      fetchImpl,
      destinationRoot,
    })
    expect(calls).toBe(0)
    expect(empty.promptCount).toBe(0)
    expect(urlOnly.attachedCount).toBe(0)
    expect(urlOnly.promptCount).toBe(0)
  })

  it('repairs once, then records a fail without a third call', async () => {
    const fixtures = readStyleResearchFixtures()
    const loaded = await loadFixturePosts(fixtures.slice(0, 1))
    const post = attachDownloadedPosts(fixtureAttachCandidates(fixtures).slice(0, 1))[0]
    expect(post).toBeDefined()
    let calls = 0
    const fetchImpl: FetchLike = async (_url, init) => {
      const payload = JSON.parse(String(init?.body)) as {
        messages: Array<{ role: string; content: unknown }>
      }
      calls += 1
      if (calls === 1) {
        return jsonResponse({
          content: [
            {
              type: 'tool_use',
              id: 'toolu_style_1',
              name: 'style_prompt',
              input: validPrompt(50),
            },
          ],
        })
      }
      const repair = payload.messages.at(-1) as {
        role: string
        content: Array<{ type: string; tool_use_id?: string; content?: string }>
      }
      expect(repair.role).toBe('user')
      expect(repair.content[0]?.type).toBe('tool_result')
      expect(repair.content[0]?.tool_use_id).toBe('toolu_style_1')
      expect(JSON.stringify(repair)).toContain('200 to 300 words')
      return jsonResponse({
        content: [{ type: 'tool_use', id: 'toolu_style_2', name: 'style_prompt', input: validPrompt(40) }],
      })
    }

    await expect(
      writeStylePrompt({
        apiKey: FAKE_ANTHROPIC,
        post: post!,
        frames: loaded[0]!.loadedFrames,
        fetchImpl,
      }),
    ).rejects.toThrow('Style-prompt repair failed')
    expect(calls).toBe(2)
  })

  it('accepts a repaired reply after one invalid first reply', async () => {
    const fixtures = readStyleResearchFixtures()
    const loaded = await loadFixturePosts(fixtures.slice(0, 1))
    const post = attachDownloadedPosts(fixtureAttachCandidates(fixtures).slice(0, 1))[0]
    let calls = 0
    const fetchImpl: FetchLike = async () => {
      calls += 1
      const input = calls === 1 ? validPrompt(10) : validPrompt(210)
      return jsonResponse({
        content: [{ type: 'tool_use', id: `toolu_${calls}`, name: 'style_prompt', input }],
      })
    }
    const result = await writeStylePrompt({
      apiKey: FAKE_ANTHROPIC,
      post: post!,
      frames: loaded[0]!.loadedFrames,
      fetchImpl,
    })
    expect(calls).toBe(2)
    expect(result.repaired).toBe(true)
    expect(result.model).toBe('claude-haiku-5-5')
  })

  it('records a failed write instead of skipping it', async () => {
    const fixtures = readStyleResearchFixtures()
    const loaded = await loadFixturePosts(fixtures.slice(0, 1))
    const fetchImpl: FetchLike = async () =>
      jsonResponse({
        content: [{ type: 'tool_use', name: 'style_prompt', input: validPrompt(12) }],
      })
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us51-fail-'))
    const staleDir = join(destinationRoot, 'val-17/failed-post/posts/clip-phone-pour')
    mkdirSync(staleDir, { recursive: true })
    writeFileSync(join(staleDir, 'prompt.json'), '{"stale":true}\n')
    const record = await runStyleResearch({
      runId: 'failed-post',
      candidates: fixtureAttachCandidates(fixtures).slice(0, 1),
      loadedPosts: loaded,
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: '' },
      fetchImpl,
      destinationRoot,
    })
    expect(record.promptCount).toBe(0)
    expect(record.writes).toHaveLength(1)
    expect(record.writes[0]?.status).toBe('failed')
    expect(record.writes[0]?.repaired).toBe(true)
    expect(record.writes[0]?.attempts).toBe(2)
    expect(record.writes[0]?.usedStillFrames).toBe(true)
    expect(record.writes[0]?.latencyMs).toBeGreaterThanOrEqual(0)
    const runJson = JSON.parse(
      readFileSync(join(destinationRoot, 'val-17/failed-post/posts/clip-phone-pour/run.json'), 'utf8'),
    ) as { status: string; repaired: boolean; attempts: number }
    expect(runJson.status).toBe('failed')
    expect(runJson.repaired).toBe(true)
    expect(runJson.attempts).toBe(2)
    expect(
      readdirSync(join(destinationRoot, 'val-17/failed-post/posts/clip-phone-pour')),
    ).not.toContain('prompt.json')
  })
})

describe('US-51 harness boundaries', () => {
  it('keeps the spike on fixture posts and the low-cost model', async () => {
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us51-val17-'))
    const fetchImpl: FetchLike = async (_url, init) => {
      const payload = JSON.parse(String(init?.body)) as { model: string }
      expect(payload.model).toBe('claude-haiku-5-5')
      return jsonResponse({
        content: [{ type: 'tool_use', name: 'style_prompt', input: validPrompt() }],
      })
    }
    const records = await runVal17Harness({
      keys: { anthropicApiKey: FAKE_ANTHROPIC, openaiApiKey: '' },
      fetchImpl,
      destinationRoot,
    })
    expect(records.map((record) => [record.runId, record.attachedCount, record.promptCount])).toEqual([
      ['url-only', 0, 0],
      ['empty', 0, 0],
      ['three-post', 3, 3],
      ['four-post', 4, 4],
    ])
  })

  it('does not call a social network API, fetch a URL, or run the old channel-pack path', () => {
    const files = walkFiles(join(root, 'spikes/ms0')).filter((path) => path.endsWith('.ts'))
    const styleFiles = files.filter((path) => path.includes('style-'))
    expect(styleFiles.length).toBeGreaterThan(0)
    for (const path of styleFiles) {
      const text = readFileSync(path, 'utf8')
      expect(text).not.toMatch(/open\.douyin|tiktok\.com\/v|xiaohongshu|rednote/i)
      expect(text).not.toMatch(/\bfetch\(\s*['"]https?:\/\/(?!api\.anthropic\.com)/)
      expect(text).not.toMatch(/6-month|six.month|rankPosts|channel pack|channel-pack/i)
      expect(text).not.toContain('claude-sonnet-5-5')
      expect(text).not.toContain('claude-opus-5-6')
      expect(text).not.toContain('claude-fable-5-2')
      expect(text).not.toMatch(/from ['"]ffmpeg|fluent-ffmpeg|ffmpeg-static/)
    }
    const manifest = readFileSync(join(root, 'package.json'), 'utf8')
    expect(manifest).not.toMatch(/ffmpeg/)
  })

  it('does not change model-config.v1.json and keeps app source from importing the harness', () => {
    const config = JSON.parse(readFileSync(join(root, 'config/model-config.v1.json'), 'utf8')) as {
      script: string
    }
    expect(config.script).toBe('claude-sonnet-5-5')
    const srcFiles = walkFiles(join(root, 'src')).filter((path) => /\.(ts|tsx|js|mjs)$/.test(path))
    for (const path of srcFiles) {
      expect(readFileSync(path, 'utf8')).not.toContain('spikes/ms0')
    }
  })
})
