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

export type AttachedPost = {
  id: string
  kind: PostKind
  caption: string
  files: AttachFile[]
  url?: string
}

function hasAttachedFiles(candidate: AttachCandidate): boolean {
  return Array.isArray(candidate.files) && candidate.files.length > 0
}

function inferKind(candidate: AttachCandidate): PostKind {
  if (candidate.kind === 'clip' || candidate.kind === 'carousel') return candidate.kind
  return (candidate.files?.length ?? 0) > 1 ? 'carousel' : 'clip'
}

export function attachDownloadedPosts(candidates: AttachCandidate[]): AttachedPost[] {
  const attached: AttachedPost[] = []
  for (const [index, candidate] of candidates.entries()) {
    if (!hasAttachedFiles(candidate)) continue
    const files = candidate.files ?? []
    attached.push({
      id: candidate.id?.trim() || `post-${index + 1}`,
      kind: inferKind(candidate),
      caption: candidate.caption ?? '',
      files: files.map((file) => ({
        filename: file.filename,
        mediaType: file.mediaType,
      })),
      url: candidate.url?.trim() ? candidate.url.trim() : undefined,
    })
  }
  return attached
}
