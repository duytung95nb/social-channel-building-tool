import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import type { AttachCandidate, PostKind } from './style-research-attach.ts'
import { spikeDir } from './paths.ts'
import {
  imageMediaTypeForFilename,
  muxMjpegVideo,
  takeStillFramesFromVideo,
  type ImageMediaType,
  type StillFrame,
} from './style-research-video.ts'

export const styleResearchFixturesPath = join(spikeDir, 'fixtures/style-research/posts.json')

export type StyleResearchFixturePost = {
  id: string
  kind: PostKind
  caption: string
  frames: string[]
  video?: string
}

export type LoadedStyleFrame = StillFrame

export type LoadedStylePost = StyleResearchFixturePost & {
  loadedFrames: LoadedStyleFrame[]
  videoBytes?: Buffer
  usedStillFrames: boolean
}

export function readStyleResearchFixtures(
  path = styleResearchFixturesPath,
): StyleResearchFixturePost[] {
  const parsed = JSON.parse(readFileSync(path, 'utf8')) as { posts?: StyleResearchFixturePost[] }
  if (!Array.isArray(parsed.posts) || parsed.posts.length < 4) {
    throw new Error('Style-research fixtures must list at least four posts.')
  }
  return parsed.posts
}

export function fixtureAttachCandidates(
  posts: StyleResearchFixturePost[] = readStyleResearchFixtures(),
): AttachCandidate[] {
  return posts.map((post) => ({
    id: post.id,
    kind: post.kind,
    caption: post.caption,
    files: post.video
      ? [{ filename: post.video }]
      : post.frames.map((filename) => ({
          filename,
          mediaType: imageMediaTypeForFilename(filename),
        })),
  }))
}

export async function generateFixtureFrame(filename: string, seed: number): Promise<LoadedStyleFrame> {
  const hue = 30 + (seed * 37) % 180
  const svg = `
    <svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">
      <rect width="256" height="256" fill="rgb(${40 + (seed % 80)},${80 + (seed % 60)},${120 + (seed % 40)})"/>
      <rect x="24" y="24" width="208" height="208" fill="none" stroke="white" stroke-width="6"/>
      <circle cx="${80 + (seed % 60)}" cy="${90 + (seed % 50)}" r="36" fill="rgb(${hue},90,70)"/>
      <rect x="48" y="168" width="160" height="48" fill="rgb(240,240,230)"/>
      <text x="58" y="198" font-size="18" fill="black">${filename.replace(/\.[^.]+$/, '')}</text>
    </svg>`
  const mediaType: ImageMediaType = imageMediaTypeForFilename(filename) ?? 'image/jpeg'
  const image = sharp(Buffer.from(svg))
  const bytes =
    mediaType === 'image/png'
      ? await image.png().toBuffer()
      : mediaType === 'image/webp'
        ? await image.webp().toBuffer()
        : await image.jpeg().toBuffer()
  return { filename, mediaType, bytes }
}

export async function loadFixturePosts(
  posts: StyleResearchFixturePost[] = readStyleResearchFixtures(),
): Promise<LoadedStylePost[]> {
  const loaded: LoadedStylePost[] = []
  for (const [postIndex, post] of posts.entries()) {
    const sourceFrames: LoadedStyleFrame[] = []
    for (const [frameIndex, filename] of post.frames.entries()) {
      sourceFrames.push(await generateFixtureFrame(filename, postIndex * 10 + frameIndex))
    }
    if (post.video) {
      const container = post.video.toLowerCase().endsWith('.mov') ? 'mov' : 'mp4'
      const videoBytes = await muxMjpegVideo(
        sourceFrames.map((frame) => frame.bytes),
        container,
      )
      loaded.push({
        ...post,
        videoBytes,
        loadedFrames: takeStillFramesFromVideo({ filename: post.video, bytes: videoBytes }),
        usedStillFrames: true,
      })
      continue
    }
    loaded.push({
      ...post,
      loadedFrames: sourceFrames,
      usedStillFrames: false,
    })
  }
  return loaded
}
