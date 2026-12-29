import { channelsMissingFollowerCount, listMatchingChannels, type ChannelCandidate, type ListedChannel } from './channels.ts'
import { DOCUMENTED_OFFICIAL_DOUYIN_CALLS } from './constants.ts'
import type { OfficialAccessAttempt } from './douyin.ts'

export type AccessAssessment = {
  permittedPathNamed: false
  od30Open: true
  listedChannels: ListedChannel[]
  canListChannelsWithFollowerCounts: boolean
  canReadOtherChannelPosts: boolean
  failReasons: string[]
  documentedCalls: readonly string[]
}

export function assessOfficialAccess(options: {
  request: string
  attempt: OfficialAccessAttempt
  candidates?: ChannelCandidate[]
}): AccessAssessment {
  const candidates = options.candidates ?? options.attempt.candidates
  const listedChannels = listMatchingChannels(candidates)
  const missingFollowers = channelsMissingFollowerCount(candidates)
  const failReasons: string[] = [
    'OD-30 is open and names no permitted Douyin access path.',
    'Official Douyin Open Platform pages checked for this spike document keyword video search, keyword experience search, the authorized account video list, and the authorized account fan count.',
    'Those documented search responses include a nickname. They do not include another channel’s follower count.',
    'The documented video list and fan count apply to the authorized account, not to another channel named by a short request.',
    'No documented official keyword user-search returns other channels with follower counts.',
    'This harness does not scrape Douyin and does not invent a third-party vendor.',
  ]

  if (!options.attempt.credentialsPresent.clientKey || !options.attempt.credentialsPresent.clientSecret) {
    failReasons.push(
      'Official search calls need a client_token from DOUYIN_CLIENT_KEY and DOUYIN_CLIENT_SECRET. Those values are not both in the environment.',
    )
  }
  if (!options.attempt.credentialsPresent.deviceId) {
    failReasons.push('Official video search requires device_id. DOUYIN_DEVICE_ID is not in the environment.')
  }

  for (const call of options.attempt.calls) {
    if (!call.attempted) {
      failReasons.push(`${call.name} was not completed: ${call.notes.join(' ')}`)
      continue
    }
    if (call.errorMessage) {
      failReasons.push(
        `${call.name} returned ${call.errorCode ?? call.httpStatus ?? 'an error'}: ${call.errorMessage}`,
      )
    }
    if (call.attempted && call.itemCount && call.itemCount > 0 && !call.hasFollowerCount) {
      failReasons.push(`${call.name} returned items without a follower-count field.`)
    }
  }

  if (missingFollowers.length > 0) {
    failReasons.push(
      `${missingFollowers.length} official search identit${missingFollowers.length === 1 ? 'y has' : 'ies have'} no follower count, so they cannot be listed under FR-55.`,
    )
  }

  const canListChannelsWithFollowerCounts = listedChannels.length > 0
  if (!canListChannelsWithFollowerCounts) {
    failReasons.push(
      `The request “${options.request}” cannot list up to 10 Douyin channels with identity, follower count, and a match reason on the documented official path.`,
    )
  }

  return {
    permittedPathNamed: false,
    od30Open: true,
    listedChannels,
    canListChannelsWithFollowerCounts,
    canReadOtherChannelPosts: false,
    failReasons: [...new Set(failReasons)],
    documentedCalls: DOCUMENTED_OFFICIAL_DOUYIN_CALLS,
  }
}
