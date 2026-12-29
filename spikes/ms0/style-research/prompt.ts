import type { FetchLike } from '../http.ts'
import { defaultFetch } from '../http.ts'
import type { ListedChannel } from './channels.ts'
import {
  ANTHROPIC_MESSAGES_URL,
  ANTHROPIC_VERSION,
  DEFAULT_STYLE_CRITERIA,
  STYLE_PROMPT_MODEL,
} from './constants.ts'
import type { ResearchPost } from './posts.ts'
import {
  parseStylePromptJson,
  repairStylePromptMessage,
  STYLE_PROMPT_JSON_SCHEMA,
  type StylePrompt,
  type StylePromptValidation,
} from './prompt-json.ts'

const STYLE_PROMPT_TOOL_NAME = 'channel_style_prompt'

export type StylePromptCallResult = {
  prompt: StylePrompt
  repaired: boolean
  attempts: number
  latencyMs: number
  model: string
  raw: string
}

type AnthropicContent =
  | { type: 'text'; text: string }
  | { type: 'tool_use'; id?: string; name: string; input: unknown }
  | { type: string; [key: string]: unknown }

type AnthropicResponse = {
  content?: AnthropicContent[]
  error?: { message?: string }
}

type AnthropicCall = {
  payload: string
  latencyMs: number
  content: AnthropicContent[]
  toolUseId?: string
}

export function assertStylePromptModel(model: string): void {
  if (model !== STYLE_PROMPT_MODEL) {
    throw new Error(`Style-prompt call must use ${STYLE_PROMPT_MODEL}.`)
  }
}

export function buildStylePromptUserText(options: {
  request: string
  channel: ListedChannel
  posts: ResearchPost[]
  criteria?: readonly string[]
}): string {
  const criteria = options.criteria ?? DEFAULT_STYLE_CRITERIA
  const lines = [
    `Research request: ${options.request}`,
    `Channel identity: ${options.channel.identity}`,
    `Channel id: ${options.channel.id}`,
    `Follower count: ${options.channel.followerCount}`,
    `Match reason: ${options.channel.matchReason}`,
    'Kept posts:',
  ]
  for (const post of options.posts) {
    lines.push(
      `- ${post.postId} (${post.format}) published ${post.publishedAt}; views ${post.viewCount}; likes ${post.likeCount}; comments ${post.commentCount}; shares ${post.shareCount}${
        post.saveCount !== undefined ? `; saves ${post.saveCount}` : ''
      }${post.caption ? `; caption: ${post.caption}` : ''}`,
    )
  }
  lines.push(`Write one style prompt with these criteria in order: ${criteria.join('; ')}.`)
  lines.push('Each criterion section must be 200 to 300 words inclusive.')
  lines.push('Return structured JSON with sections[]. Each section has criterion and text.')
  return lines.join('\n')
}

export function extractStylePromptPayload(response: AnthropicResponse): string {
  const content = response.content ?? []
  const tool = content.find((block) => block.type === 'tool_use' && block.name === STYLE_PROMPT_TOOL_NAME)
  if (tool && tool.type === 'tool_use') {
    return JSON.stringify(tool.input)
  }
  const texts = content
    .filter((block): block is { type: 'text'; text: string } => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
  return texts.join('\n')
}

export function extractToolUseId(response: AnthropicResponse): string | undefined {
  const tool = (response.content ?? []).find(
    (block) => block.type === 'tool_use' && block.name === STYLE_PROMPT_TOOL_NAME,
  )
  if (tool && tool.type === 'tool_use' && typeof tool.id === 'string' && tool.id.length > 0) {
    return tool.id
  }
  return undefined
}

export function buildStylePromptRepairMessages(
  userText: string,
  first: Pick<AnthropicCall, 'payload' | 'content' | 'toolUseId'>,
  validationError: string,
): unknown[] {
  const repairText = repairStylePromptMessage(validationError)
  if (first.toolUseId) {
    return [
      { role: 'user', content: userText },
      { role: 'assistant', content: first.content },
      {
        role: 'user',
        content: [
          {
            type: 'tool_result',
            tool_use_id: first.toolUseId,
            is_error: true,
            content: repairText,
          },
        ],
      },
    ]
  }
  return [
    { role: 'user', content: userText },
    { role: 'assistant', content: first.payload },
    { role: 'user', content: repairText },
  ]
}

async function callAnthropic(options: {
  apiKey: string
  model: string
  system: string
  messages: unknown[]
  fetchImpl: FetchLike
}): Promise<AnthropicCall> {
  assertStylePromptModel(options.model)
  const started = Date.now()
  const response = await options.fetchImpl(ANTHROPIC_MESSAGES_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': options.apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: options.model,
      max_tokens: 8192,
      system: options.system,
      messages: options.messages,
      tools: [
        {
          name: STYLE_PROMPT_TOOL_NAME,
          description: 'Structured channel style prompt JSON with one section per criterion.',
          input_schema: STYLE_PROMPT_JSON_SCHEMA,
        },
      ],
    }),
  })
  const latencyMs = Date.now() - started
  const body = (await response.json()) as AnthropicResponse
  if (!response.ok) {
    throw new Error(body.error?.message ?? `Anthropic style-prompt call failed with HTTP ${response.status}.`)
  }
  return {
    payload: extractStylePromptPayload(body),
    latencyMs,
    content: body.content ?? [],
    toolUseId: extractToolUseId(body),
  }
}

export async function generateStylePrompt(options: {
  apiKey: string
  request: string
  channel: ListedChannel
  posts: ResearchPost[]
  criteria?: readonly string[]
  model?: string
  fetchImpl?: FetchLike
}): Promise<StylePromptCallResult> {
  const model = options.model ?? STYLE_PROMPT_MODEL
  assertStylePromptModel(model)
  const fetchImpl = options.fetchImpl ?? defaultFetch
  const criteria = options.criteria ?? DEFAULT_STYLE_CRITERIA
  const userText = buildStylePromptUserText({
    request: options.request,
    channel: options.channel,
    posts: options.posts,
    criteria,
  })
  const system =
    'You write a channel style prompt from kept Douyin posts. Reply with structured JSON only.'
  const first = await callAnthropic({
    apiKey: options.apiKey,
    model,
    system,
    messages: [{ role: 'user', content: userText }],
    fetchImpl,
  })
  const firstValidation = parseStylePromptJson(first.payload, criteria)
  if (firstValidation.ok) {
    return {
      prompt: firstValidation.prompt,
      repaired: false,
      attempts: 1,
      latencyMs: first.latencyMs,
      model,
      raw: first.payload,
    }
  }

  const repair = await callAnthropic({
    apiKey: options.apiKey,
    model,
    system,
    messages: buildStylePromptRepairMessages(userText, first, firstValidation.error),
    fetchImpl,
  })
  const secondValidation: StylePromptValidation = parseStylePromptJson(repair.payload, criteria)
  if (!secondValidation.ok) {
    throw new Error(`Style prompt repair failed: ${secondValidation.error}`)
  }
  return {
    prompt: secondValidation.prompt,
    repaired: true,
    attempts: 2,
    latencyMs: first.latencyMs + repair.latencyMs,
    model,
    raw: repair.payload,
  }
}
