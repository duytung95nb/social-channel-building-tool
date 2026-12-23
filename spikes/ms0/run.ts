import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { listBriefFiles, loadLockImages, readBrief, type Brief } from './brief.ts'
import { loadModelConfig, loadPromptTemplate } from './config.ts'
import { buildContactSheet, slideFilename } from './contact-sheet.ts'
import { readProviderKeys, redactSecrets, type ProviderKeys } from './env.ts'
import type { FetchLike } from './http.ts'
import { fixturesDir, locksDir, outputDir, VAL04_BRIEF_IDS } from './paths.ts'
import { renderSlide } from './render.ts'
import { generateScript } from './script.ts'

export type ScriptRunRecord = {
  briefId: string
  repaired: boolean
  attempts: number
  latencyMs: number
  slideCount: number
}

export type RenderMetric = {
  briefId: string
  slide: number
  latencyMs: number
  byteSize: number
  width: number
  height: number
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)
}

export async function runScriptBrief(options: {
  brief: Brief
  keys: ProviderKeys
  fetchImpl?: FetchLike
  locksDirectory?: string
  destinationRoot?: string
}): Promise<ScriptRunRecord> {
  const prompt = loadPromptTemplate()
  const models = loadModelConfig()
  const locks = loadLockImages(options.brief, options.locksDirectory ?? locksDir)
  const result = await generateScript({
    apiKey: options.keys.anthropicApiKey,
    model: models.script,
    system: prompt.body,
    brief: options.brief,
    locks,
    fetchImpl: options.fetchImpl,
  })
  const destination = join(options.destinationRoot ?? outputDir, 'val-03', options.brief.id)
  mkdirSync(destination, { recursive: true })
  writeJson(join(destination, 'script.json'), result.script)
  const record: ScriptRunRecord = {
    briefId: options.brief.id,
    repaired: result.repaired,
    attempts: result.attempts,
    latencyMs: result.latencyMs,
    slideCount: result.script.slides.length,
  }
  writeJson(join(destination, 'run.json'), record)
  return record
}

export async function runRenderBrief(options: {
  brief: Brief
  keys: ProviderKeys
  fetchImpl?: FetchLike
  locksDirectory?: string
  destinationRoot?: string
  script?: { caption: string; slides: Array<{ text: string; visual: string; imagePrompt: string }> }
}): Promise<RenderMetric[]> {
  const models = loadModelConfig()
  const locks = loadLockImages(options.brief, options.locksDirectory ?? locksDir)
  const script =
    options.script ??
    (
      await generateScript({
        apiKey: options.keys.anthropicApiKey,
        model: models.script,
        system: loadPromptTemplate().body,
        brief: options.brief,
        locks,
        fetchImpl: options.fetchImpl,
      })
    ).script

  const destination = join(options.destinationRoot ?? outputDir, 'val-04', options.brief.id)
  const slidesDir = join(destination, 'slides')
  mkdirSync(slidesDir, { recursive: true })
  writeJson(join(destination, 'script.json'), script)

  const metrics: RenderMetric[] = []
  const slideBytes: Buffer[] = []
  for (const [offset, slide] of script.slides.entries()) {
    const index = offset + 1
    const rendered = await renderSlide({
      apiKey: options.keys.openaiApiKey,
      model: models.image,
      quality: models.imageQuality,
      slide,
      index,
      locks,
      fetchImpl: options.fetchImpl,
    })
    writeFileSync(join(slidesDir, slideFilename(index)), rendered.bytes)
    slideBytes.push(rendered.bytes)
    const metric: RenderMetric = {
      briefId: options.brief.id,
      slide: index,
      latencyMs: rendered.latencyMs,
      byteSize: rendered.byteSize,
      width: rendered.width,
      height: rendered.height,
    }
    metrics.push(metric)
    console.log(
      `${options.brief.id} slide ${index}: ${rendered.latencyMs} ms, ${rendered.byteSize} bytes, ${rendered.width}x${rendered.height}`,
    )
  }

  writeFileSync(join(destination, 'contact-sheet.jpg'), await buildContactSheet(slideBytes))
  writeJson(join(destination, 'metrics.json'), metrics)
  return metrics
}

export async function runVal03(options: {
  keys?: ProviderKeys
  fetchImpl?: FetchLike
  locksDirectory?: string
  fixturesDirectory?: string
  destinationRoot?: string
  briefIds?: string[]
}): Promise<ScriptRunRecord[]> {
  const keys = options.keys ?? readProviderKeys(process.env, { anthropic: true, openai: false })
  const ids =
    options.briefIds ??
    listBriefFiles(options.fixturesDirectory ?? fixturesDir).map((name) => name.replace(/\.json$/, ''))
  const records: ScriptRunRecord[] = []
  for (const id of ids) {
    const brief = readBrief(id, options.fixturesDirectory ?? fixturesDir)
    records.push(
      await runScriptBrief({
        brief,
        keys,
        fetchImpl: options.fetchImpl,
        locksDirectory: options.locksDirectory,
        destinationRoot: options.destinationRoot,
      }),
    )
  }
  writeJson(join(options.destinationRoot ?? outputDir, 'val-03', 'summary.json'), records)
  return records
}

export async function runVal04(options: {
  keys?: ProviderKeys
  fetchImpl?: FetchLike
  locksDirectory?: string
  fixturesDirectory?: string
  destinationRoot?: string
  briefIds?: readonly string[]
}): Promise<RenderMetric[]> {
  const keys = options.keys ?? readProviderKeys()
  const ids = options.briefIds ?? VAL04_BRIEF_IDS
  const metrics: RenderMetric[] = []
  for (const id of ids) {
    const brief = readBrief(id, options.fixturesDirectory ?? fixturesDir)
    metrics.push(
      ...(await runRenderBrief({
        brief,
        keys,
        fetchImpl: options.fetchImpl,
        locksDirectory: options.locksDirectory,
        destinationRoot: options.destinationRoot,
      })),
    )
  }
  writeJson(join(options.destinationRoot ?? outputDir, 'val-04', 'summary.json'), metrics)
  return metrics
}

export function formatCliError(error: unknown, keys?: Partial<ProviderKeys>): string {
  const message = error instanceof Error ? error.message : String(error)
  return redactSecrets(message, keys)
}
