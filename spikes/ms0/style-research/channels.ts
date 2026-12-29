import { MAX_LISTED_CHANNELS } from './constants.ts'

export type ChannelCandidate = {
  id: string
  identity: string
  followerCount: number | null
  matchReason: string
  relevance: number
}

export type ListedChannel = {
  id: string
  identity: string
  followerCount: number
  matchReason: string
  relevance: number
}

export function hasListableIdentity(candidate: ChannelCandidate): boolean {
  return candidate.identity.trim().length > 0 && candidate.matchReason.trim().length > 0
}

export function hasFollowerCount(candidate: ChannelCandidate): candidate is ChannelCandidate & {
  followerCount: number
} {
  return typeof candidate.followerCount === 'number' && Number.isFinite(candidate.followerCount)
}

export function listMatchingChannels(candidates: ChannelCandidate[]): ListedChannel[] {
  const listable = candidates.filter(
    (candidate): candidate is ChannelCandidate & { followerCount: number } =>
      hasListableIdentity(candidate) && hasFollowerCount(candidate),
  )
  listable.sort((left, right) => {
    if (right.relevance !== left.relevance) return right.relevance - left.relevance
    if (right.followerCount !== left.followerCount) return right.followerCount - left.followerCount
    return left.identity.localeCompare(right.identity)
  })
  return listable.slice(0, MAX_LISTED_CHANNELS).map((candidate) => ({
    id: candidate.id,
    identity: candidate.identity,
    followerCount: candidate.followerCount,
    matchReason: candidate.matchReason,
    relevance: candidate.relevance,
  }))
}

export function approveListedChannels(
  listed: ListedChannel[],
  approvedNames: string[],
): ListedChannel[] {
  const wanted = new Set(approvedNames.map((name) => name.trim()).filter((name) => name.length > 0))
  if (wanted.size === 0) return []
  return listed.filter((channel) => wanted.has(channel.identity) || wanted.has(channel.id))
}

export function channelsMissingFollowerCount(candidates: ChannelCandidate[]): ChannelCandidate[] {
  return candidates.filter((candidate) => hasListableIdentity(candidate) && !hasFollowerCount(candidate))
}
