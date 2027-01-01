import {
  imageMediaTypeForFilename,
  isImageFilename,
  isVideoFilename,
  videoMediaTypeForFilename,
  type ImageMediaType,
  type VideoMediaType,
} from './style-research-video.ts'

export type PostKind = 'clip' | 'carousel'

export type AttachFile = {
  filename: string
  mediaType?: string
}

export type AttachCandidate = {
  id?: string
  kind?: PostKind
  caption?: string
  url?: string
  files?: AttachFile[]
}

export type AttachedFile = {
  filename: string
  mediaType: ImageMediaType | VideoMediaType
}

export type AttachedPost = {
  id: string
  kind: PostKind
  caption: string
  files: AttachedFile[]
  url?: string
  heldAsVideo: boolean
}

function inferKind(candidate: AttachCandidate, files: AttachedFile[]): PostKind {
  if (candidate.kind === 'clip' || candidate.kind === 'carousel') return candidate.kind
  if (files.some((file) => isVideoFilename(file.filename))) return 'clip'
  return files.length > 1 ? 'carousel' : 'clip'
}

function acceptedFiles(candidate: AttachCandidate): AttachedFile[] {
  const accepted: AttachedFile[] = []
  for (const file of candidate.files ?? []) {
    const filename = file.filename?.trim() ?? ''
    if (!filename) continue
    const imageType = imageMediaTypeForFilename(filename)
    if (imageType) {
      accepted.push({ filename, mediaType: imageType })
      continue
    }
    const videoType = videoMediaTypeForFilename(filename)
    if (videoType) accepted.push({ filename, mediaType: videoType })
  }
  return accepted
}

function filesForKind(kind: PostKind, files: AttachedFile[]): AttachedFile[] {
  if (kind === 'carousel') {
    return files.filter((file) => isImageFilename(file.filename))
  }
  const videos = files.filter((file) => isVideoFilename(file.filename))
  if (videos.length > 0) return videos.slice(0, 1)
  return files.filter((file) => isImageFilename(file.filename))
}

export function attachDownloadedPosts(candidates: AttachCandidate[]): AttachedPost[] {
  const attached: AttachedPost[] = []
  for (const [index, candidate] of candidates.entries()) {
    const accepted = acceptedFiles(candidate)
    if (accepted.length === 0) continue
    const kind = inferKind(candidate, accepted)
    const files = filesForKind(kind, accepted)
    if (files.length === 0) continue
    attached.push({
      id: candidate.id?.trim() || `post-${index + 1}`,
      kind,
      caption: candidate.caption ?? '',
      files,
      url: candidate.url?.trim() ? candidate.url.trim() : undefined,
      heldAsVideo: kind === 'clip' && files.some((file) => isVideoFilename(file.filename)),
    })
  }
  return attached
}
