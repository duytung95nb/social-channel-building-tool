import type { Brief, LoadedLock } from './brief.ts'
import type { FetchLike } from './http.ts'
import { defaultFetch } from './http.ts'
import {
  parseScriptJson,
  repairUserMessage,
  SCRIPT_JSON_SCHEMA,
  type CarouselScript,
  type ScriptValidation,
} from './script-json.ts'

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'
const SCRIPT_TOOL_NAME = 'carousel_script'

export type ScriptCallResult = {
  script: CarouselScript
  repaired: boolean
  attempts: number
  latencyMs: number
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

function imageBlock(lock: LoadedLock): Record<string, unknown> {
  return {
    type: 'image',
    source: {
      type: 'base64',
      media_type: lock.mediaType,
      data: lock.bytes.toString('base64'),
    },
  }
}

export function buildScriptUserContent(brief: Brief, locks: LoadedLock[]): unknown[] {
  const lines = [
    `Chủ đề: ${brief.topic}`,
    `Sản phẩm: ${brief.product.name} (${brief.product.productType})`,
    `Nhân vật: ${brief.character.name}`,
    `Phong cách: ${brief.style.name}`,
  ]
  if (brief.patternNote) lines.push(`Ghi chú pattern: ${brief.patternNote}`)
  lines.push('Ảnh khóa gửi kèm theo thứ tự:')
  for (const lock of locks) {
    lines.push(`- ${lock.role}: ${lock.filename}`)
  }
  lines.push(
    'Trả về JSON có caption và slides[]. Mỗi slide có text, visual và imagePrompt. Số slide từ 2 đến 20.',
  )

  return [{ type: 'text', text: lines.join('\n') }, ...locks.map(imageBlock)]
}

export function extractScriptPayload(response: AnthropicResponse): string {
  const content = response.content ?? []
  const tool = content.find((block) => block.type === 'tool_use' && block.name === SCRIPT_TOOL_NAME)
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
    (block) => block.type === 'tool_use' && block.name === SCRIPT_TOOL_NAME,
  )
  if (tool && tool.type === 'tool_use' && typeof tool.id === 'string' && tool.id.length > 0) {
    return tool.id
  }
  return undefined
}

export function buildRepairMessages(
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
  system: string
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
      max_tokens: 8192,
      system: options.system,
      messages: options.messages,
      tools: [
        {
          name: SCRIPT_TOOL_NAME,
          description: 'Structured carousel script JSON with caption and slides.',
          input_schema: SCRIPT_JSON_SCHEMA,
        },
      ],
    }),
  })
  const latencyMs = Date.now() - started
  const body = (await response.json()) as AnthropicResponse
  if (!response.ok) {
    throw new Error(body.error?.message ?? `Anthropic script call failed with HTTP ${response.status}.`)
  }
  return {
    payload: extractScriptPayload(body),
    latencyMs,
    content: body.content ?? [],
    toolUseId: extractToolUseId(body),
  }
}

export async function generateScript(options: {
  apiKey: string
  model: string
  system: string
  brief: Brief
  locks: LoadedLock[]
  fetchImpl?: FetchLike
}): Promise<ScriptCallResult> {
  const fetchImpl = options.fetchImpl ?? defaultFetch
  const userContent = buildScriptUserContent(options.brief, options.locks)
  const first = await callAnthropic({
    apiKey: options.apiKey,
    model: options.model,
    system: options.system,
    messages: [{ role: 'user', content: userContent }],
    fetchImpl,
  })
  const firstValidation = parseScriptJson(first.payload)
  if (firstValidation.ok) {
    return {
      script: firstValidation.script,
      repaired: false,
      attempts: 1,
      latencyMs: first.latencyMs,
      raw: first.payload,
    }
  }

  const repair = await callAnthropic({
    apiKey: options.apiKey,
    model: options.model,
    system: options.system,
    messages: buildRepairMessages(userContent, first, firstValidation.error),
    fetchImpl,
  })
  const secondValidation: ScriptValidation = parseScriptJson(repair.payload)
  if (!secondValidation.ok) {
    throw new Error(`Script repair failed: ${secondValidation.error}`)
  }
  return {
    script: secondValidation.script,
    repaired: true,
    attempts: 2,
    latencyMs: first.latencyMs + repair.latencyMs,
    raw: repair.payload,
  }
}
