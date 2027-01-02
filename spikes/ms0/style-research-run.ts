import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { readProviderKeys, type ProviderKeys } from './env.ts'
import type { FetchLike } from './http.ts'
import { outputDir } from './paths.ts'
import { attachDownloadedPosts, type AttachCandidate, type AttachedPost } from './style-research-attach.ts'
import {
  fixtureAttachCandidates,
  loadFixturePosts,
  readStyleResearchFixtures,
  type LoadedStylePost,
} from './style-research-fixtures.ts'
import { criterionWordCounts, STYLE_PROMPT_MODEL } from './style-prompt-json.ts'
import { StylePromptCallError, writeStylePrompt } from './style-prompt.ts'
import { isVideoFilename } from './style-research-video.ts'

export type StylePromptWriteRecord = {
  postId: string
  kind: AttachedPost['kind']
  model: string
  repaired: boolean
  attempts: number
  latencyMs: number
  status: 'written' | 'failed'
  usedStillFrames: boolean
  error?: string
  rawExcerpt?: string
  wordCounts?: Record<string, number>
}

export type StyleResearchRunRecord = {
  runId: string
  model: string
  attachedCount: number
  promptCount: number
  writes: StylePromptWriteRecord[]
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)
}

function loadedPost(post: AttachedPost, loaded: LoadedStylePost[]): LoadedStylePost {
  const match = loaded.find((item) => item.id === post.id)
  if (!match) {
    throw new Error(`No fixture frames loaded for attached post ${post.id}.`)
  }
  return match
}

function usedStillFramesFor(post: AttachedPost, loaded?: LoadedStylePost): boolean {
  if (post.kind !== 'clip') return false
  if (loaded?.usedStillFrames) return true
  return post.heldAsVideo || post.files.some((file) => isVideoFilename(file.filename))
}

export async function runStyleResearch(options: {
  runId: string
  candidates: AttachCandidate[]
  loadedPosts?: LoadedStylePost[]
  keys?: ProviderKeys
  fetchImpl?: FetchLike
  destinationRoot?: string
}): Promise<StyleResearchRunRecord> {
  const attached = attachDownloadedPosts(options.candidates)
  const destination = join(options.destinationRoot ?? outputDir, 'val-17', options.runId)
  mkdirSync(destination, { recursive: true })
  writeJson(join(destination, 'attach.json'), {
    attachedCount: attached.length,
    posts: attached.map((post) => ({
      id: post.id,
      kind: post.kind,
      caption: post.caption,
      files: post.files.map((file) => file.filename),
      heldAsVideo: post.heldAsVideo,
      url: post.url ?? null,
    })),
  })

  const writes: StylePromptWriteRecord[] = []
  if (attached.length === 0) {
    const record: StyleResearchRunRecord = {
      runId: options.runId,
      model: STYLE_PROMPT_MODEL,
      attachedCount: 0,
      promptCount: 0,
      writes,
    }
    writeJson(join(destination, 'summary.json'), record)
    return record
  }

  const keys = options.keys ?? readProviderKeys(process.env, { anthropic: true, openai: false })
  const loaded = options.loadedPosts ?? (await loadFixturePosts())

  for (const post of attached) {
    const postDir = join(destination, 'posts', post.id)
    mkdirSync(postDir, { recursive: true })
    const loadedMatch = loaded.find((item) => item.id === post.id)
    const usedStillFrames = usedStillFramesFor(post, loadedMatch)
    try {
      const match = loadedPost(post, loaded)
      const result = await writeStylePrompt({
        apiKey: keys.anthropicApiKey,
        post,
        frames: match.loadedFrames,
        fetchImpl: options.fetchImpl,
      })
      writeJson(join(postDir, 'prompt.json'), result.prompt)
      const write: StylePromptWriteRecord = {
        postId: post.id,
        kind: post.kind,
        model: result.model,
        repaired: result.repaired,
        attempts: result.attempts,
        latencyMs: result.latencyMs,
        status: 'written',
        usedStillFrames,
        wordCounts: criterionWordCounts(result.prompt),
      }
      writeJson(join(postDir, 'run.json'), write)
      writes.push(write)
    } catch (error) {
      const callError = error instanceof StylePromptCallError ? error : undefined
      rmSync(join(postDir, 'prompt.json'), { force: true })
      const write: StylePromptWriteRecord = {
        postId: post.id,
        kind: post.kind,
        model: callError?.model ?? STYLE_PROMPT_MODEL,
        repaired: callError?.repaired ?? false,
        attempts: callError?.attempts ?? 1,
        latencyMs: callError?.latencyMs ?? 0,
        status: 'failed',
        usedStillFrames,
        error: error instanceof Error ? error.message : String(error),
        rawExcerpt: callError?.raw ? callError.raw.slice(0, 1000) : undefined,
      }
      writeJson(join(postDir, 'run.json'), write)
      writes.push(write)
    }
  }

  const record: StyleResearchRunRecord = {
    runId: options.runId,
    model: STYLE_PROMPT_MODEL,
    attachedCount: attached.length,
    promptCount: writes.filter((write) => write.status === 'written').length,
    writes,
  }
  writeJson(join(destination, 'summary.json'), record)
  return record
}

export async function runVal17Harness(options: {
  keys?: ProviderKeys
  fetchImpl?: FetchLike
  destinationRoot?: string
} = {}): Promise<StyleResearchRunRecord[]> {
  const fixtures = readStyleResearchFixtures()
  const loaded = await loadFixturePosts(fixtures)
  const candidates = fixtureAttachCandidates(fixtures)
  const destinationRoot = options.destinationRoot
  const keys = options.keys

  const records = [
    await runStyleResearch({
      runId: 'url-only',
      candidates: [{ url: 'https://example.invalid/post/1' }],
      loadedPosts: loaded,
      keys,
      fetchImpl: options.fetchImpl,
      destinationRoot,
    }),
    await runStyleResearch({
      runId: 'empty',
      candidates: [],
      loadedPosts: loaded,
      keys,
      fetchImpl: options.fetchImpl,
      destinationRoot,
    }),
    await runStyleResearch({
      runId: 'three-post',
      candidates: candidates.slice(0, 3),
      loadedPosts: loaded,
      keys,
      fetchImpl: options.fetchImpl,
      destinationRoot,
    }),
    await runStyleResearch({
      runId: 'four-post',
      candidates: candidates.slice(0, 4),
      loadedPosts: loaded,
      keys,
      fetchImpl: options.fetchImpl,
      destinationRoot,
    }),
  ]

  writeJson(join(destinationRoot ?? outputDir, 'val-17', 'summary.json'), records)
  return records
}
