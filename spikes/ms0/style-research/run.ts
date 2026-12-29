import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { redactSecrets } from '../env.ts'
import type { FetchLike } from '../http.ts'
import { outputDir } from '../paths.ts'
import { assessOfficialAccess, type AccessAssessment } from './access.ts'
import { approveListedChannels, type ListedChannel } from './channels.ts'
import {
  DEFAULT_STYLE_RESEARCH_REQUEST,
  STYLE_PROMPT_MODEL,
} from './constants.ts'
import {
  attemptOfficialDouyinAccess,
  readDouyinCredentials,
  type DouyinCredentials,
  type OfficialAccessAttempt,
} from './douyin.ts'
import { keepViralPosts, type ResearchPost } from './posts.ts'
import { generateStylePrompt, type StylePromptCallResult } from './prompt.ts'

export type StyleResearchDouyinClient = {
  listChannels(request: string): Promise<ListedChannel[]>
  listChannelPosts(channel: ListedChannel): Promise<ResearchPost[]>
}

export type ChannelPromptRecord = {
  channel: ListedChannel
  keptPosts: ResearchPost[]
  shortfall: number
  candidateCount: number
  prompt?: StylePromptCallResult
  promptError?: string
}

export type StyleResearchRunResult = {
  request: string
  runStartedAt: string
  model: string
  access: AccessAssessment
  officialAttempt: OfficialAccessAttempt
  listedChannels: ListedChannel[]
  approvedChannels: ListedChannel[]
  channelResults: ChannelPromptRecord[]
  stoppedBecause: string | null
  anthropicCalled: boolean
  latencyMs: number
  outputDir: string
}

export type ApprovalWaiter = (listed: ListedChannel[]) => Promise<string[]>

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)
}

export function styleResearchOutputDir(destinationRoot = outputDir): string {
  return join(destinationRoot, 'val-17')
}

export function rejectEmptyRequest(request: string): string {
  const trimmed = request.trim()
  if (trimmed.length === 0) {
    throw new Error('Empty style-research request does not start a run.')
  }
  return trimmed
}

export async function runStyleResearchSpike(options: {
  request?: string
  approvedNames?: string[]
  waitForApprovals?: ApprovalWaiter
  anthropicApiKey?: string
  credentials?: DouyinCredentials
  fetchImpl?: FetchLike
  douyinClient?: StyleResearchDouyinClient
  destinationRoot?: string
  now?: Date
  env?: NodeJS.ProcessEnv
}): Promise<StyleResearchRunResult> {
  const started = Date.now()
  const runStartedAt = options.now ?? new Date()
  const request = rejectEmptyRequest(options.request ?? DEFAULT_STYLE_RESEARCH_REQUEST)
  const destination = styleResearchOutputDir(options.destinationRoot)
  mkdirSync(destination, { recursive: true })

  const credentials = options.credentials ?? readDouyinCredentials(options.env ?? process.env)
  let officialAttempt: OfficialAccessAttempt
  let listedChannels: ListedChannel[] = []
  let access: AccessAssessment

  if (options.douyinClient) {
    listedChannels = await options.douyinClient.listChannels(request)
    officialAttempt = {
      credentialsPresent: {
        clientKey: false,
        clientSecret: false,
        accessToken: false,
        openId: false,
        deviceId: false,
      },
      calls: [
        {
          name: 'injected_douyin_client',
          url: 'fake://douyin',
          attempted: true,
          itemCount: listedChannels.length,
          fieldsSeen: ['identity', 'followerCount', 'matchReason'],
          hasFollowerCount: listedChannels.every((channel) => Number.isFinite(channel.followerCount)),
          notes: ['Automated tests inject a fake Douyin client.'],
        },
      ],
      candidates: listedChannels.map((channel) => ({ ...channel })),
      authorizedAccountPosts: [],
    }
    access = {
      permittedPathNamed: false,
      od30Open: true,
      listedChannels,
      canListChannelsWithFollowerCounts: listedChannels.length > 0,
      canReadOtherChannelPosts: listedChannels.length > 0,
      failReasons: listedChannels.length > 0 ? [] : ['Fake Douyin client returned no listable channels.'],
      documentedCalls: [],
    }
  } else {
    officialAttempt = await attemptOfficialDouyinAccess({
      request,
      credentials,
      fetchImpl: options.fetchImpl,
    })
    access = assessOfficialAccess({
      request,
      attempt: officialAttempt,
    })
    listedChannels = access.listedChannels
  }

  const resultBase = {
    request,
    runStartedAt: runStartedAt.toISOString(),
    model: STYLE_PROMPT_MODEL,
    access,
    officialAttempt,
    listedChannels,
  }

  if (!access.canListChannelsWithFollowerCounts || listedChannels.length === 0) {
    const stoppedBecause =
      'No permitted Douyin path listed channels with identity, follower count, and a match reason.'
    const result: StyleResearchRunResult = {
      ...resultBase,
      approvedChannels: [],
      channelResults: [],
      stoppedBecause,
      anthropicCalled: false,
      latencyMs: Date.now() - started,
      outputDir: destination,
    }
    writeRunOutput(destination, result, options.anthropicApiKey)
    return result
  }

  let approvedNames = options.approvedNames ?? []
  if (approvedNames.length === 0 && options.waitForApprovals) {
    approvedNames = await options.waitForApprovals(listedChannels)
  }
  const approvedChannels = approveListedChannels(listedChannels, approvedNames)
  if (approvedChannels.length === 0) {
    const result: StyleResearchRunResult = {
      ...resultBase,
      approvedChannels,
      channelResults: [],
      stoppedBecause: 'No approved channel was named, so no posts were kept and no style prompt was written.',
      anthropicCalled: false,
      latencyMs: Date.now() - started,
      outputDir: destination,
    }
    writeRunOutput(destination, result, options.anthropicApiKey)
    return result
  }

  if (!options.douyinClient) {
    const result: StyleResearchRunResult = {
      ...resultBase,
      approvedChannels,
      channelResults: [],
      stoppedBecause:
        'Official Douyin calls cannot obtain another approved channel’s public clips or carousels.',
      anthropicCalled: false,
      latencyMs: Date.now() - started,
      outputDir: destination,
    }
    writeRunOutput(destination, result, options.anthropicApiKey)
    return result
  }

  const apiKey = options.anthropicApiKey?.trim() ?? ''
  if (apiKey.length === 0) {
    throw new Error('Missing environment ANTHROPIC_API_KEY. Keys stay in the environment.')
  }

  const channelResults: ChannelPromptRecord[] = []
  let anthropicCalled = false
  for (const channel of approvedChannels) {
    const posts = await options.douyinClient.listChannelPosts(channel)
    const kept = keepViralPosts(
      posts.filter((post) => post.channelId === channel.id),
      runStartedAt,
    )
    const record: ChannelPromptRecord = {
      channel,
      keptPosts: kept.kept,
      shortfall: kept.shortfall,
      candidateCount: kept.candidateCount,
    }
    if (kept.kept.length === 0) {
      record.promptError = 'No obtainable clip or carousel from the previous 6 months.'
      channelResults.push(record)
      continue
    }
    try {
      anthropicCalled = true
      record.prompt = await generateStylePrompt({
        apiKey,
        request,
        channel,
        posts: kept.kept,
        fetchImpl: options.fetchImpl,
      })
    } catch (error) {
      record.promptError = error instanceof Error ? error.message : String(error)
    }
    channelResults.push(record)
  }

  const result: StyleResearchRunResult = {
    ...resultBase,
    approvedChannels,
    channelResults,
    stoppedBecause: channelResults.some((record) => record.promptError)
      ? 'One or more approved channels recorded a post shortfall or a style-prompt fail.'
      : null,
    anthropicCalled,
    latencyMs: Date.now() - started,
    outputDir: destination,
  }
  writeRunOutput(destination, result, apiKey)
  return result
}

function writeRunOutput(
  destination: string,
  result: StyleResearchRunResult,
  anthropicApiKey?: string,
): void {
  const secrets = { anthropicApiKey }
  const summary = {
    request: result.request,
    runStartedAt: result.runStartedAt,
    model: result.model,
    latencyMs: result.latencyMs,
    stoppedBecause: result.stoppedBecause,
    anthropicCalled: result.anthropicCalled,
    listedChannelCount: result.listedChannels.length,
    approvedChannelCount: result.approvedChannels.length,
    failReasons: result.access.failReasons,
    documentedCalls: result.access.documentedCalls,
    officialCalls: result.officialAttempt.calls,
    credentialsPresent: result.officialAttempt.credentialsPresent,
  }
  writeJson(join(destination, 'summary.json'), JSON.parse(redactSecrets(JSON.stringify(summary), secrets)))
  writeJson(join(destination, 'channels.json'), result.listedChannels)
  writeJson(join(destination, 'approvals.json'), result.approvedChannels)
  writeJson(
    join(destination, 'latency.json'),
    result.channelResults.map((record) => ({
      channelId: record.channel.id,
      identity: record.channel.identity,
      shortfall: record.shortfall,
      keptPostCount: record.keptPosts.length,
      model: record.prompt?.model ?? STYLE_PROMPT_MODEL,
      latencyMs: record.prompt?.latencyMs ?? 0,
      repaired: record.prompt?.repaired ?? false,
      promptError: record.promptError ?? null,
    })),
  )
  for (const record of result.channelResults) {
    const channelDir = join(destination, record.channel.id.replace(/[^\w.-]+/g, '_'))
    mkdirSync(channelDir, { recursive: true })
    writeJson(join(channelDir, 'posts.json'), record.keptPosts)
    writeJson(join(channelDir, 'shortfall.json'), {
      candidateCount: record.candidateCount,
      kept: record.keptPosts.length,
      shortfall: record.shortfall,
    })
    if (record.prompt) {
      writeJson(join(channelDir, 'prompt.json'), {
        model: record.prompt.model,
        latencyMs: record.prompt.latencyMs,
        repaired: record.prompt.repaired,
        attempts: record.prompt.attempts,
        sections: record.prompt.prompt.sections,
      })
    } else if (record.promptError) {
      writeJson(join(channelDir, 'prompt-fail.json'), { error: record.promptError })
    }
  }
}

export function formatStyleResearchCliError(error: unknown, anthropicApiKey?: string): string {
  const message = error instanceof Error ? error.message : String(error)
  return redactSecrets(message, { anthropicApiKey })
}
