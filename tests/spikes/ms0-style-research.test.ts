import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { approveListedChannels, listMatchingChannels, type ChannelCandidate } from '../../spikes/ms0/style-research/channels.ts'
import {
  DEFAULT_STYLE_CRITERIA,
  FORBIDDEN_STYLE_MODELS,
  STYLE_PROMPT_MODEL,
} from '../../spikes/ms0/style-research/constants.ts'
import { attemptOfficialDouyinAccess } from '../../spikes/ms0/style-research/douyin.ts'
import type { FetchLike } from '../../spikes/ms0/http.ts'
import {
  keepViralPosts,
  likesFromDouyin,
  rankViralPosts,
  viewsFromDouyin,
  type ResearchPost,
} from '../../spikes/ms0/style-research/posts.ts'
import {
  countWords,
  parseStylePromptJson,
  wordsOfLength,
} from '../../spikes/ms0/style-research/prompt-json.ts'
import { generateStylePrompt } from '../../spikes/ms0/style-research/prompt.ts'
import {
  rejectEmptyRequest,
  runStyleResearchSpike,
  type StyleResearchDouyinClient,
} from '../../spikes/ms0/style-research/run.ts'

const root = join(import.meta.dirname, '../..')
const FAKE_ANTHROPIC = 'test-anthropic-key-not-a-real-secret'
const RUN_STARTED = new Date('2026-12-29T00:00:00.000Z')

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

function candidate(
  identity: string,
  followerCount: number | null,
  relevance: number,
  matchReason = `Matches ${identity}`,
): ChannelCandidate {
  return { id: identity, identity, followerCount, matchReason, relevance }
}

function post(overrides: Partial<ResearchPost> & Pick<ResearchPost, 'postId'>): ResearchPost {
  return {
    channelId: 'Alpha Brush',
    format: 'clip',
    publishedAt: '2026-11-01T00:00:00.000Z',
    viewCount: 100,
    likeCount: 10,
    commentCount: 2,
    shareCount: 1,
    ...overrides,
  }
}

function validPrompt() {
  return {
    sections: DEFAULT_STYLE_CRITERIA.map((criterion) => ({
      criterion,
      text: wordsOfLength(220, criterion.slice(0, 3).replace(/\s/g, '')),
    })),
  }
}

function shortPrompt() {
  return {
    sections: DEFAULT_STYLE_CRITERIA.map((criterion) => ({
      criterion,
      text: wordsOfLength(40, 'short'),
    })),
  }
}

function fakeDouyin(channels: ChannelCandidate[], posts: Record<string, ResearchPost[]>): StyleResearchDouyinClient {
  return {
    async listChannels() {
      return listMatchingChannels(channels)
    },
    async listChannelPosts(channel) {
      return posts[channel.id] ?? []
    },
  }
}

describe('US-51 channel list, approval, window, and D-39 ranking', () => {
  it('rejects an empty request', () => {
    expect(() => rejectEmptyRequest('   ')).toThrow('Empty style-research request does not start a run.')
  })

  it('lists at most 10 channels, ranks relevance then follower count, and drops rows without follower counts', () => {
    const listed = listMatchingChannels([
      candidate('Low relevance giant', 9_000_000, 1),
      candidate('High relevance small', 12_000, 5),
      candidate('High relevance large', 80_000, 5),
      candidate('No followers', null, 9),
      ...Array.from({ length: 12 }, (_, index) => candidate(`Filler ${index + 1}`, 1000 + index, 2)),
    ])
    expect(listed).toHaveLength(10)
    expect(listed[0]?.identity).toBe('High relevance large')
    expect(listed[1]?.identity).toBe('High relevance small')
    expect(listed.some((channel) => channel.identity === 'No followers')).toBe(false)
    expect(listed.every((channel) => channel.identity && channel.matchReason && channel.followerCount >= 0)).toBe(
      true,
    )
  })

  it('keeps only the two named approved channels', () => {
    const listed = listMatchingChannels([
      candidate('Alpha Brush', 50_000, 3),
      candidate('Beta Brush', 40_000, 3),
      candidate('Gamma Brush', 30_000, 3),
    ])
    const approved = approveListedChannels(listed, ['Alpha Brush', 'Gamma Brush'])
    expect(approved.map((channel) => channel.identity)).toEqual(['Alpha Brush', 'Gamma Brush'])
    expect(approveListedChannels(listed, [])).toEqual([])
  })

  it('keeps at most 3 posts from the previous 6 months and records a shortfall', () => {
    const kept = keepViralPosts(
      [
        post({ postId: 'old', publishedAt: '2026-06-28T23:59:59.000Z', viewCount: 999_999 }),
        post({ postId: 'in-1', publishedAt: '2026-07-01T00:00:00.000Z', viewCount: 500 }),
        post({ postId: 'in-2', publishedAt: '2026-12-01T00:00:00.000Z', viewCount: 400, format: 'carousel' }),
        post({ postId: 'future', publishedAt: '2026-12-30T00:00:00.000Z', viewCount: 800_000 }),
      ],
      RUN_STARTED,
    )
    expect(kept.kept.map((item) => item.postId)).toEqual(['in-1', 'in-2'])
    expect(kept.shortfall).toBe(1)
    expect(kept.candidateCount).toBe(2)
  })

  it('ranks by views, then engagement rate by views, then shares, and maps Douyin play and digg counts', () => {
    expect(viewsFromDouyin({ play_count: 321, view_count: 1 })).toBe(321)
    expect(likesFromDouyin({ digg_count: 44, like_count: 1 })).toBe(44)
    const ranked = rankViralPosts([
      post({ postId: 'same-views-low-rate', viewCount: 1000, likeCount: 10, commentCount: 0, shareCount: 50 }),
      post({
        postId: 'same-views-high-rate',
        viewCount: 1000,
        likeCount: 80,
        commentCount: 10,
        shareCount: 10,
        saveCount: 20,
      }),
      post({ postId: 'more-views', viewCount: 2000, likeCount: 1, commentCount: 0, shareCount: 0 }),
      post({
        postId: 'same-views-same-rate-more-shares',
        viewCount: 1000,
        likeCount: 10,
        commentCount: 0,
        shareCount: 80,
      }),
    ])
    expect(ranked.map((item) => item.postId)).toEqual([
      'more-views',
      'same-views-high-rate',
      'same-views-same-rate-more-shares',
      'same-views-low-rate',
    ])
  })
})

describe('US-51 style-prompt JSON guard and fake Anthropic', () => {
  it('accepts the seven default criteria at 200 and 300 words', () => {
    const prompt = {
      sections: DEFAULT_STYLE_CRITERIA.map((criterion, index) => ({
        criterion,
        text: wordsOfLength(index === 0 ? 200 : 300, 'word'),
      })),
    }
    const parsed = parseStylePromptJson(JSON.stringify(prompt))
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.prompt.sections).toHaveLength(7)
      expect(parsed.prompt.sections[0]?.wordCount).toBe(200)
      expect(parsed.prompt.sections[1]?.wordCount).toBe(300)
    }
  })

  it('rejects a criterion outside 200 to 300 words', () => {
    const parsed = parseStylePromptJson(JSON.stringify(shortPrompt()))
    expect(parsed.ok).toBe(false)
    if (!parsed.ok) expect(parsed.error).toContain('outside the 200–300 guard')
    expect(countWords(wordsOfLength(199))).toBe(199)
  })

  it('calls claude-haiku-5-5 and repairs once with the validator error', async () => {
    const bodies: unknown[] = []
    const fetchImpl: FetchLike = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { model: string; messages: unknown[] }
      bodies.push(body)
      expect(body.model).toBe(STYLE_PROMPT_MODEL)
      expect(FORBIDDEN_STYLE_MODELS).not.toContain(body.model)
      if (bodies.length === 1) {
        return jsonResponse({ content: [{ type: 'text', text: JSON.stringify(shortPrompt()) }] })
      }
      return jsonResponse({
        content: [{ type: 'tool_use', id: 'tool-2', name: 'channel_style_prompt', input: validPrompt() }],
      })
    }

    const result = await generateStylePrompt({
      apiKey: FAKE_ANTHROPIC,
      request: 'top trending in tooth brush marketing now',
      channel: {
        id: 'Alpha Brush',
        identity: 'Alpha Brush',
        followerCount: 50_000,
        matchReason: 'toothbrush marketing',
        relevance: 3,
      },
      posts: [post({ postId: 'in-1' })],
      fetchImpl,
    })
    expect(result.model).toBe('claude-haiku-5-5')
    expect(result.repaired).toBe(true)
    expect(result.attempts).toBe(2)
    expect(result.prompt.sections).toHaveLength(7)
    expect(bodies).toHaveLength(2)
    expect(JSON.stringify(bodies[1])).toContain('outside the 200–300 guard')
  })

  it('records a fail after one unsuccessful repair and does not make a third call', async () => {
    let calls = 0
    const fetchImpl: FetchLike = async () => {
      calls += 1
      return jsonResponse({ content: [{ type: 'text', text: JSON.stringify(shortPrompt()) }] })
    }
    await expect(
      generateStylePrompt({
        apiKey: FAKE_ANTHROPIC,
        request: 'top trending in tooth brush marketing now',
        channel: {
          id: 'Alpha Brush',
          identity: 'Alpha Brush',
          followerCount: 50_000,
          matchReason: 'toothbrush marketing',
          relevance: 3,
        },
        posts: [post({ postId: 'in-1' })],
        fetchImpl,
      }),
    ).rejects.toThrow('Style prompt repair failed')
    expect(calls).toBe(2)
  })
})

describe('US-51 harness wiring with fake Douyin and Anthropic', () => {
  it('writes prompts for two approved channels and keeps unapproved channels untouched', async () => {
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us51-val17-'))
    const anthropicBodies: Array<{ model: string }> = []
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe('https://api.anthropic.com/v1/messages')
      const body = JSON.parse(String(init?.body)) as { model: string }
      anthropicBodies.push(body)
      return jsonResponse({
        content: [{ type: 'tool_use', name: 'channel_style_prompt', input: validPrompt() }],
      })
    }
    const result = await runStyleResearchSpike({
      request: 'top trending in tooth brush marketing now',
      approvedNames: ['Alpha Brush', 'Beta Brush'],
      anthropicApiKey: FAKE_ANTHROPIC,
      destinationRoot,
      now: RUN_STARTED,
      fetchImpl,
      douyinClient: fakeDouyin(
        [
          candidate('Alpha Brush', 90_000, 4, 'toothbrush demo'),
          candidate('Beta Brush', 70_000, 4, 'toothbrush routine'),
          candidate('Gamma Brush', 60_000, 4, 'toothbrush haul'),
        ],
        {
          'Alpha Brush': [
            post({ postId: 'a1', channelId: 'Alpha Brush', viewCount: 900 }),
            post({ postId: 'a2', channelId: 'Alpha Brush', viewCount: 800 }),
            post({ postId: 'a3', channelId: 'Alpha Brush', viewCount: 700 }),
            post({ postId: 'a4', channelId: 'Alpha Brush', viewCount: 600 }),
            post({
              postId: 'a-old',
              channelId: 'Alpha Brush',
              publishedAt: '2026-01-01T00:00:00.000Z',
              viewCount: 50_000,
            }),
          ],
          'Beta Brush': [
            post({ postId: 'b1', channelId: 'Beta Brush', viewCount: 300 }),
            post({ postId: 'b2', channelId: 'Beta Brush', viewCount: 200 }),
          ],
          'Gamma Brush': [post({ postId: 'g1', channelId: 'Gamma Brush', viewCount: 10_000 })],
        },
      ),
    })

    expect(result.listedChannels).toHaveLength(3)
    expect(result.approvedChannels.map((channel) => channel.identity)).toEqual(['Alpha Brush', 'Beta Brush'])
    expect(result.channelResults).toHaveLength(2)
    expect(result.channelResults[0]?.keptPosts.map((item) => item.postId)).toEqual(['a1', 'a2', 'a3'])
    expect(result.channelResults[1]?.keptPosts).toHaveLength(2)
    expect(result.channelResults[1]?.shortfall).toBe(1)
    expect(result.channelResults.every((record) => record.prompt?.model === 'claude-haiku-5-5')).toBe(true)
    expect(anthropicBodies).toHaveLength(2)
    expect(anthropicBodies.every((body) => body.model === 'claude-haiku-5-5')).toBe(true)
    expect(result.anthropicCalled).toBe(true)

    const output = join(destinationRoot, 'val-17')
    const summary = JSON.parse(readFileSync(join(output, 'summary.json'), 'utf8')) as {
      model: string
      latencyMs: number
    }
    expect(summary.model).toBe('claude-haiku-5-5')
    expect(summary.latencyMs).toBeGreaterThanOrEqual(0)
    const written = readFileSync(join(output, 'summary.json'), 'utf8')
    expect(written).not.toContain(FAKE_ANTHROPIC)
    expect(readFileSync(join(output, 'Alpha_Brush', 'prompt.json'), 'utf8')).toContain('Camera & POV')
    expect(readdirSync(output)).not.toContain('Gamma_Brush')
  })

  it('records an official-path fail when search hits have no follower count and does not call Anthropic', async () => {
    const destinationRoot = mkdtempSync(join(tmpdir(), 'us51-fail-'))
    const called: string[] = []
    const fetchImpl: FetchLike = async (url) => {
      called.push(url)
      if (url.startsWith('https://api.anthropic.com/')) {
        throw new Error('Anthropic must not be called after an access-path fail.')
      }
      if (url.startsWith('https://open.douyin.com/oauth/client_token/')) {
        return jsonResponse({ data: { access_token: 'fake-client-token', error_code: 0 } })
      }
      if (url.startsWith('https://open.douyin.com/dy_open_api/v1/search/video/')) {
        return jsonResponse({
          err_no: 0,
          data: {
            data: {
              video_list: [{ item_id: '1', nickname: 'Alpha Brush', statistics: { digg_count: 9 } }],
            },
          },
        })
      }
      if (url.startsWith('https://open.douyin.com/dy_open_api/v1/search/experience/')) {
        return jsonResponse({
          err_no: 0,
          data: { data: [{ item_id: '2', nickname: 'Beta Brush' }] },
        })
      }
      return jsonResponse({ data: { error_code: 2190002, description: 'access_token无效' } })
    }

    const result = await runStyleResearchSpike({
      request: 'top trending in tooth brush marketing now',
      approvedNames: ['Alpha Brush', 'Beta Brush'],
      anthropicApiKey: FAKE_ANTHROPIC,
      destinationRoot,
      fetchImpl,
      credentials: {
        clientKey: 'fake-client-key',
        clientSecret: 'fake-client-secret',
        accessToken: '',
        openId: '',
        deviceId: '123456',
      },
    })

    expect(result.listedChannels).toEqual([])
    expect(result.stoppedBecause).toContain('No permitted Douyin path listed channels')
    expect(result.anthropicCalled).toBe(false)
    expect(called.some((url) => url.includes('api.anthropic.com'))).toBe(false)
    expect(called.some((url) => url.includes('open.douyin.com'))).toBe(true)
    expect(called.some((url) => url.includes('douyin.com/video') && !url.includes('open.douyin.com'))).toBe(false)
    const summary = readFileSync(join(destinationRoot, 'val-17', 'summary.json'), 'utf8')
    expect(summary).toContain('OD-30 is open')
    expect(summary).toContain('does not scrape')
    expect(summary).not.toContain('fake-client-secret')
    expect(summary).not.toContain(FAKE_ANTHROPIC)
  })

  it('does not scrape or invent a vendor in the official client', async () => {
    const source = readFileSync(join(root, 'spikes/ms0/style-research/douyin.ts'), 'utf8')
    const constants = readFileSync(join(root, 'spikes/ms0/style-research/constants.ts'), 'utf8')
    expect(constants).toContain('https://open.douyin.com/dy_open_api/v1/search/video/')
    expect(source).not.toContain('www.douyin.com')
    expect(constants).not.toContain('www.douyin.com')
    expect(source).not.toMatch(/tikhub|rapidapi|apify/i)
    const attempt = await attemptOfficialDouyinAccess({
      request: 'top trending in tooth brush marketing now',
      credentials: {
        clientKey: '',
        clientSecret: '',
        accessToken: '',
        openId: '',
        deviceId: '',
      },
      fetchImpl: async (url) => {
        expect(url.startsWith('https://open.douyin.com/')).toBe(true)
        return jsonResponse({ err_no: 28001007, err_msg: '参数不合法' })
      },
    })
    expect(attempt.candidates).toEqual([])
    expect(attempt.calls.some((call) => call.url.includes('open.douyin.com'))).toBe(true)
  })
})

describe('US-51 harness boundaries', () => {
  it('keeps the spike model on claude-haiku-5-5 and leaves model-config.v1.json unchanged', () => {
    const promptSource = readFileSync(join(root, 'spikes/ms0/style-research/prompt.ts'), 'utf8')
    const constants = readFileSync(join(root, 'spikes/ms0/style-research/constants.ts'), 'utf8')
    const modelConfig = readFileSync(join(root, 'config/model-config.v1.json'), 'utf8')
    expect(constants).toContain("STYLE_PROMPT_MODEL = 'claude-haiku-5-5'")
    expect(promptSource).toContain('STYLE_PROMPT_MODEL')
    expect(promptSource).not.toContain('gpt-image')
    expect(modelConfig).toContain('claude-sonnet-5-5')
    expect(modelConfig).not.toContain('claude-haiku-5-5')
  })

  it('keeps generated VAL-17 output out of git', () => {
    const gitignore = readFileSync(join(root, '.gitignore'), 'utf8')
    expect(gitignore).toContain('spikes/ms0/output/')
    const ignored = execFileSync('git', ['check-ignore', '-v', 'spikes/ms0/output/val-17/summary.json'], {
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
