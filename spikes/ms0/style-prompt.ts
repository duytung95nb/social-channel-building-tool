import type { FetchLike } from './http.ts'
import { defaultFetch } from './http.ts'
import type { LoadedStyleFrame } from './style-research-fixtures.ts'
import type { AttachedPost } from './style-research-attach.ts'
import {
  defaultCriteriaInstruction,
  parseStylePromptJson,
  repairUserMessage,
  STYLE_PROMPT_JSON_SCHEMA,
  STYLE_PROMPT_MODEL,
  type StylePrompt,
  type StylePromptValidation,
} from './style-prompt-json.ts'

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'
const STYLE_TOOL_NAME = 'style_prompt'

export type StylePromptCallResult = {
  prompt: StylePrompt
  repaired: boolean
  attempts: number
  latencyMs: number
  raw: string
  model: string
}

export class StylePromptCallError extends Error {
  readonly repaired: boolean
  readonly attempts: number
  readonly latencyMs: number
  readonly raw: string
  readonly model: string

  constructor(options: {
    message: string
    repaired: boolean
    attempts: number
    latencyMs: number
    raw: string
    model: string
  }) {
    super(options.message)
    this.name = 'StylePromptCallError'
    this.repaired = options.repaired
    this.attempts = options.attempts
    this.latencyMs = options.latencyMs
    this.raw = options.raw
    this.model = options.model
  }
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

function imageBlock(frame: LoadedStyleFrame): Record<string, unknown> {
  if (!frame.mediaType.startsWith('image/')) {
    throw new Error('Style-prompt calls send still frames, not a native video file.')
  }
  return {
    type: 'image',
    source: {
      type: 'base64',
      media_type: frame.mediaType,
      data: frame.bytes.toString('base64'),
    },
  }
}

export function buildStylePromptUserContent(
  post: AttachedPost,
  frames: LoadedStyleFrame[],
): unknown[] {
  const lines = [
    `Post id: ${post.id}`,
    `Post kind: ${post.kind}`,
    `Caption: ${post.caption}`,
    'This call receives only this one attached post. Do not blend other posts.',
    'Write one style prompt for this post.',
    'Use each default criterion name as a JSON key under criteria.',
    'Each criterion must be 200 to 300 words. Aim for about 250 words. Count the words before you return.',
    'Each criterion must follow the D-50 explanation for that name:',
    defaultCriteriaInstruction(),
    'Attached frames for this post, in order:',
    ...frames.map((frame) => `- ${frame.filename}`),
  ]
  return [{ type: 'text', text: lines.join('\n') }, ...frames.map(imageBlock)]
}

export function extractStylePayload(response: AnthropicResponse): string {
  const content = response.content ?? []
  const tool = content.find((block) => block.type === 'tool_use' && block.name === STYLE_TOOL_NAME)
  if (tool && tool.type === 'tool_use') {
    return typeof tool.input === 'string' ? tool.input : JSON.stringify(tool.input)
  }
  const texts = content
    .filter((block): block is { type: 'text'; text: string } => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
  return texts.join('\n')
}

export function extractStyleToolUseId(response: AnthropicResponse): string | undefined {
  const tool = (response.content ?? []).find(
    (block) => block.type === 'tool_use' && block.name === STYLE_TOOL_NAME,
  )
  if (tool && tool.type === 'tool_use' && typeof tool.id === 'string' && tool.id.length > 0) {
    return tool.id
  }
  return undefined
}

export function buildStyleRepairMessages(
  userContent: unknown[],
  first: Pick<AnthropicCall, 'payload' | 'content' | 'toolUseId'>,
  validationError: string,
): unknown[] {
  const repairText = repairUserMessage(validationError)
  if (first.toolUseId) {
    return [
      { role: 'user', content: userContent },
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
    { role: 'user', content: userContent },
    { role: 'assistant', content: first.payload },
    { role: 'user', content: repairText },
  ]
}

async function callAnthropic(options: {
  apiKey: string
  model: string
  messages: unknown[]
  fetchImpl: FetchLike
}): Promise<AnthropicCall> {
  const started = Date.now()
  const response = await options.fetchImpl(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': options.apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: options.model,
      max_tokens: 16384,
      system:
        'You write one visual-style prompt for one attached social post. Return structured JSON only.',
      messages: options.messages,
      tools: [
        {
          name: STYLE_TOOL_NAME,
          description: 'Structured style prompt JSON with one 200-to-300-word section per default criterion.',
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
    payload: extractStylePayload(body),
    latencyMs,
    content: body.content ?? [],
    toolUseId: extractStyleToolUseId(body),
  }
}

export async function writeStylePrompt(options: {
  apiKey: string
  post: AttachedPost
  frames: LoadedStyleFrame[]
  fetchImpl?: FetchLike
  model?: string
}): Promise<StylePromptCallResult> {
  const fetchImpl = options.fetchImpl ?? defaultFetch
  const model = options.model ?? STYLE_PROMPT_MODEL
  if (model !== STYLE_PROMPT_MODEL) {
    throw new Error(`Style-research spike uses ${STYLE_PROMPT_MODEL} only.`)
  }
  const userContent = buildStylePromptUserContent(options.post, options.frames)
  const first = await callAnthropic({
    apiKey: options.apiKey,
    model,
    messages: [{ role: 'user', content: userContent }],
    fetchImpl,
  })
  const firstValidation = parseStylePromptJson(first.payload)
  if (firstValidation.ok) {
    return {
      prompt: firstValidation.prompt,
      repaired: false,
      attempts: 1,
      latencyMs: first.latencyMs,
      raw: first.payload,
      model,
    }
  }

  const repair = await callAnthropic({
    apiKey: options.apiKey,
    model,
    messages: buildStyleRepairMessages(userContent, first, firstValidation.error),
    fetchImpl,
  })
  const secondValidation: StylePromptValidation = parseStylePromptJson(repair.payload)
  if (!secondValidation.ok) {
    throw new StylePromptCallError({
      message: `Style-prompt repair failed: ${secondValidation.error}`,
      repaired: true,
      attempts: 2,
      latencyMs: first.latencyMs + repair.latencyMs,
      raw: repair.payload,
      model,
    })
  }
  return {
    prompt: secondValidation.prompt,
    repaired: true,
    attempts: 2,
    latencyMs: first.latencyMs + repair.latencyMs,
    raw: repair.payload,
    model,
  }
}
