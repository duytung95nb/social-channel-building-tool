import type { LoadedLock } from './brief.ts'
import type { FetchLike } from './http.ts'
import { defaultFetch } from './http.ts'
import { REQUEST_SIZE } from './paths.ts'
import { selectReferences } from './references.ts'
import { toSlideJpeg, type ResizedJpeg } from './resize.ts'
import type { ScriptSlide } from './script-json.ts'

const OPENAI_EDITS_URL = 'https://api.openai.com/v1/images/edits'

export const CONSISTENCY_SUFFIX = [
  'Giữ bao bì, nhãn, khuôn mặt, tóc, trang phục và phong cách khớp ảnh khóa.',
  'Chữ trên slide là tiếng Việt, do mô hình ảnh vẽ trong khung hình.',
  'Không dùng slide khác làm ảnh neo.',
].join(' ')

export type RenderedSlide = ResizedJpeg & {
  index: number
  latencyMs: number
  byteSize: number
  requestSize: string
  referenceCount: number
  referenceFilenames: string[]
}

type OpenAiImageResponse = {
  data?: Array<{ b64_json?: string }>
  error?: { message?: string }
}

export function buildRenderPrompt(slide: ScriptSlide): string {
  return [
    slide.imagePrompt,
    `Chữ trên ảnh: ${slide.text}`,
    CONSISTENCY_SUFFIX,
  ].join('\n\n')
}

export function buildEditsForm(options: {
  model: string
  quality: string
  prompt: string
  references: LoadedLock[]
}): FormData {
  const form = new FormData()
  form.append('model', options.model)
  form.append('prompt', options.prompt)
  form.append('size', REQUEST_SIZE)
  form.append('quality', options.quality)
  form.append('n', '1')
  for (const reference of options.references) {
    form.append(
      'image[]',
      new Blob([new Uint8Array(reference.bytes)], { type: reference.mediaType }),
      reference.filename,
    )
  }
  return form
}

export async function renderSlide(options: {
  apiKey: string
  model: string
  quality: string
  slide: ScriptSlide
  index: number
  locks: LoadedLock[]
  fetchImpl?: FetchLike
}): Promise<RenderedSlide> {
  const selected = selectReferences(options.locks)
  if (!selected.ok) throw new Error(selected.error)
  if (selected.references.length > 16) {
    throw new Error('Render request exceeded the 16-reference limit.')
  }

  const fetchImpl = options.fetchImpl ?? defaultFetch
  const started = Date.now()
  const response = await fetchImpl(OPENAI_EDITS_URL, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${options.apiKey}`,
    },
    body: buildEditsForm({
      model: options.model,
      quality: options.quality,
      prompt: buildRenderPrompt(options.slide),
      references: selected.references,
    }),
  })
  const latencyMs = Date.now() - started
  const body = (await response.json()) as OpenAiImageResponse
  if (!response.ok) {
    throw new Error(body.error?.message ?? `OpenAI render call failed with HTTP ${response.status}.`)
  }
  const encoded = body.data?.[0]?.b64_json
  if (!encoded) {
    throw new Error('OpenAI render reply did not include image bytes.')
  }
  const resized = await toSlideJpeg(Buffer.from(encoded, 'base64'))
  return {
    ...resized,
    index: options.index,
    latencyMs,
    byteSize: resized.bytes.length,
    requestSize: REQUEST_SIZE,
    referenceCount: selected.references.length,
    referenceFilenames: selected.references.map((lock) => lock.filename),
  }
}
