import type { FetchLike } from '../http.ts'
import { defaultFetch } from '../http.ts'
import type { ChannelCandidate } from './channels.ts'
import {
  DOUYIN_AUTHORIZED_FANS_URL,
  DOUYIN_AUTHORIZED_VIDEO_LIST_URL,
  DOUYIN_CLIENT_TOKEN_URL,
  DOUYIN_EXPERIENCE_SEARCH_URL,
  DOUYIN_VIDEO_SEARCH_URL,
} from './constants.ts'
import {
  likesFromDouyin,
  savesFromDouyin,
  viewsFromDouyin,
  type ResearchPost,
} from './posts.ts'

export type DouyinCredentials = {
  clientKey: string
  clientSecret: string
  accessToken: string
  openId: string
  deviceId: string
}

export type OfficialCallRecord = {
  name: string
  url: string
  attempted: boolean
  httpStatus?: number
  errorCode?: string | number
  errorMessage?: string
  itemCount?: number
  fieldsSeen: string[]
  hasFollowerCount: boolean
  notes: string[]
}

export type OfficialAccessAttempt = {
  credentialsPresent: {
    clientKey: boolean
    clientSecret: boolean
    accessToken: boolean
    openId: boolean
    deviceId: boolean
  }
  calls: OfficialCallRecord[]
  candidates: ChannelCandidate[]
  authorizedAccountPosts: ResearchPost[]
}

type JsonRecord = Record<string, unknown>

export function readDouyinCredentials(env: NodeJS.ProcessEnv = process.env): DouyinCredentials {
  return {
    clientKey: env.DOUYIN_CLIENT_KEY?.trim() ?? '',
    clientSecret: env.DOUYIN_CLIENT_SECRET?.trim() ?? '',
    accessToken: env.DOUYIN_ACCESS_TOKEN?.trim() ?? '',
    openId: env.DOUYIN_OPEN_ID?.trim() ?? '',
    deviceId: env.DOUYIN_DEVICE_ID?.trim() ?? '',
  }
}

export function credentialPresence(
  credentials: DouyinCredentials,
): OfficialAccessAttempt['credentialsPresent'] {
  return {
    clientKey: credentials.clientKey.length > 0,
    clientSecret: credentials.clientSecret.length > 0,
    accessToken: credentials.accessToken.length > 0,
    openId: credentials.openId.length > 0,
    deviceId: credentials.deviceId.length > 0,
  }
}

function asRecord(value: unknown): JsonRecord | undefined {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as JsonRecord
  }
  return undefined
}

function collectFields(value: unknown, into: Set<string>, depth = 0): void {
  if (depth > 5 || value === null || value === undefined) return
  if (Array.isArray(value)) {
    for (const item of value.slice(0, 5)) collectFields(item, into, depth + 1)
    return
  }
  const record = asRecord(value)
  if (!record) return
  for (const [key, nested] of Object.entries(record)) {
    into.add(key)
    collectFields(nested, into, depth + 1)
  }
}

function followerCountFrom(record: JsonRecord): number | null {
  for (const key of ['follower_count', 'followerCount', 'fans_count', 'fan_count', 'total_fans']) {
    const value = record[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

function nicknameFrom(record: JsonRecord): string {
  for (const key of ['nickname', 'unique_id', 'author_name', 'user_name']) {
    const value = record[key]
    if (typeof value === 'string' && value.trim().length > 0) return value.trim()
  }
  return ''
}

export function extractSearchItems(body: unknown): JsonRecord[] {
  const root = asRecord(body)
  if (!root) return []
  const data = asRecord(root.data) ?? root
  const nested = asRecord(data.data) ?? data
  const lists = [nested.video_list, nested.data, data.video_list, data.list, root.video_list]
  for (const list of lists) {
    if (Array.isArray(list)) {
      return list.map(asRecord).filter((item): item is JsonRecord => item !== undefined)
    }
  }
  return []
}

function errorFromBody(body: unknown): { code?: string | number; message?: string } {
  const root = asRecord(body)
  if (!root) return {}
  const data = asRecord(root.data)
  const extra = asRecord(root.extra)
  const code = root.err_no ?? root.error_code ?? data?.error_code ?? extra?.error_code
  const message =
    (typeof root.err_msg === 'string' && root.err_msg) ||
    (typeof root.description === 'string' && root.description) ||
    (typeof data?.description === 'string' && data.description) ||
    (typeof extra?.description === 'string' && extra.description) ||
    undefined
  return {
    code: typeof code === 'string' || typeof code === 'number' ? code : undefined,
    message,
  }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text.trim().length === 0) return {}
  try {
    return JSON.parse(text) as unknown
  } catch {
    return { err_msg: 'Response was not JSON.' }
  }
}

async function callOfficial(options: {
  name: string
  url: string
  init?: RequestInit
  fetchImpl: FetchLike
}): Promise<{ record: OfficialCallRecord; body: unknown }> {
  try {
    const response = await options.fetchImpl(options.url, options.init)
    const body = await readJson(response)
    const fields = new Set<string>()
    collectFields(body, fields)
    const error = errorFromBody(body)
    const items = extractSearchItems(body)
    return {
      body,
      record: {
        name: options.name,
        url: options.url.split('?')[0] ?? options.url,
        attempted: true,
        httpStatus: response.status,
        errorCode: error.code,
        errorMessage: error.message,
        itemCount: items.length,
        fieldsSeen: [...fields].sort(),
        hasFollowerCount: [...fields].some((field) =>
          ['follower_count', 'followerCount', 'fans_count', 'fan_count', 'total_fans'].includes(field),
        ),
        notes: [],
      },
    }
  } catch (error) {
    return {
      body: {},
      record: {
        name: options.name,
        url: options.url.split('?')[0] ?? options.url,
        attempted: true,
        errorMessage: error instanceof Error ? error.message : String(error),
        fieldsSeen: [],
        hasFollowerCount: false,
        notes: ['Official call failed before a JSON body was read.'],
      },
    }
  }
}

function skippedCall(name: string, url: string, reason: string): OfficialCallRecord {
  return {
    name,
    url,
    attempted: false,
    fieldsSeen: [],
    hasFollowerCount: false,
    notes: [reason],
  }
}

export function candidatesFromSearchItems(items: JsonRecord[], request: string): ChannelCandidate[] {
  const byIdentity = new Map<string, ChannelCandidate>()
  for (const item of items) {
    const identity = nicknameFrom(item)
    if (!identity) continue
    const followerCount = followerCountFrom(item)
    const existing = byIdentity.get(identity)
    if (existing) {
      if (existing.followerCount === null && followerCount !== null) {
        existing.followerCount = followerCount
      }
      continue
    }
    byIdentity.set(identity, {
      id: identity,
      identity,
      followerCount,
      matchReason: `Official search hit for “${request}”`,
      relevance: 1,
    })
  }
  return [...byIdentity.values()]
}

export function postsFromAuthorizedVideoList(body: unknown, channelId: string): ResearchPost[] {
  const root = asRecord(body)
  const data = asRecord(root?.data) ?? root
  const list = data?.list
  if (!Array.isArray(list)) return []
  const posts: ResearchPost[] = []
  for (const entry of list) {
    const item = asRecord(entry)
    if (!item) continue
    const stats = asRecord(item.statistics) ?? item
    const metrics = {
      play_count: typeof stats.play_count === 'number' ? stats.play_count : undefined,
      view_count: typeof stats.view_count === 'number' ? stats.view_count : undefined,
      digg_count: typeof stats.digg_count === 'number' ? stats.digg_count : undefined,
      like_count: typeof stats.like_count === 'number' ? stats.like_count : undefined,
      comment_count: typeof stats.comment_count === 'number' ? stats.comment_count : undefined,
      share_count: typeof stats.share_count === 'number' ? stats.share_count : undefined,
      collect_count: typeof stats.collect_count === 'number' ? stats.collect_count : undefined,
      save_count: typeof stats.save_count === 'number' ? stats.save_count : undefined,
    }
    const created =
      typeof item.create_time === 'number'
        ? new Date(item.create_time * 1000).toISOString()
        : typeof item.create_time === 'string'
          ? item.create_time
          : ''
    const postId =
      (typeof item.item_id === 'string' && item.item_id) ||
      (typeof item.video_id === 'string' && item.video_id) ||
      ''
    if (!postId || !created) continue
    posts.push({
      postId,
      channelId,
      format: 'clip',
      url: typeof item.share_url === 'string' ? item.share_url : undefined,
      publishedAt: created,
      viewCount: viewsFromDouyin(metrics),
      likeCount: likesFromDouyin(metrics),
      commentCount: typeof metrics.comment_count === 'number' ? metrics.comment_count : 0,
      shareCount: typeof metrics.share_count === 'number' ? metrics.share_count : 0,
      saveCount: savesFromDouyin(metrics),
      caption: typeof item.title === 'string' ? item.title : undefined,
    })
  }
  return posts
}

export async function attemptOfficialDouyinAccess(options: {
  request: string
  credentials?: DouyinCredentials
  fetchImpl?: FetchLike
}): Promise<OfficialAccessAttempt> {
  const credentials = options.credentials ?? readDouyinCredentials()
  const fetchImpl = options.fetchImpl ?? defaultFetch
  const presence = credentialPresence(credentials)
  const calls: OfficialCallRecord[] = []
  const searchBodies: unknown[] = []
  let clientToken = credentials.accessToken
  let authorizedAccountPosts: ResearchPost[] = []

  if (presence.clientKey && presence.clientSecret) {
    const tokenCall = await callOfficial({
      name: 'client_token',
      url: DOUYIN_CLIENT_TOKEN_URL,
      fetchImpl,
      init: {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          client_key: credentials.clientKey,
          client_secret: credentials.clientSecret,
          grant_type: 'client_credential',
        }),
      },
    })
    tokenCall.record.notes.push('Client token is requested only to call documented search endpoints.')
    calls.push(tokenCall.record)
    const tokenBody = asRecord(tokenCall.body)
    const tokenData = asRecord(tokenBody?.data) ?? tokenBody
    if (typeof tokenData?.access_token === 'string' && tokenData.access_token.length > 0) {
      clientToken = tokenData.access_token
    }
  } else {
    calls.push(
      skippedCall(
        'client_token',
        DOUYIN_CLIENT_TOKEN_URL,
        'DOUYIN_CLIENT_KEY and DOUYIN_CLIENT_SECRET are not both in the environment.',
      ),
    )
  }

  const searchHeaders: Record<string, string> = {
    'content-type': 'application/json',
  }
  if (clientToken) searchHeaders['access-token'] = clientToken

  const videoSearchParams = new URLSearchParams({
    keyword: options.request,
    count: '10',
    cursor: '0',
    publish_time: '180',
  })
  if (credentials.deviceId) videoSearchParams.set('device_id', credentials.deviceId)
  if (credentials.openId) videoSearchParams.set('open_id', credentials.openId)

  if (clientToken && credentials.deviceId) {
    const videoSearch = await callOfficial({
      name: 'video_search',
      url: `${DOUYIN_VIDEO_SEARCH_URL}?${videoSearchParams.toString()}`,
      fetchImpl,
      init: { method: 'GET', headers: searchHeaders },
    })
    videoSearch.record.notes.push(
      'Official video search sample responses include nickname and digg_count. They do not document follower count.',
    )
    calls.push(videoSearch.record)
    searchBodies.push(videoSearch.body)
  } else {
    calls.push(
      skippedCall(
        'video_search',
        DOUYIN_VIDEO_SEARCH_URL,
        clientToken
          ? 'Official video search requires device_id, and DOUYIN_DEVICE_ID is not in the environment.'
          : 'Official video search requires an access-token header.',
      ),
    )
    const unauthenticated = await callOfficial({
      name: 'video_search_unauthenticated_probe',
      url: `${DOUYIN_VIDEO_SEARCH_URL}?${new URLSearchParams({ keyword: options.request, count: '10' }).toString()}`,
      fetchImpl,
      init: { method: 'GET', headers: { 'content-type': 'application/json' } },
    })
    unauthenticated.record.notes.push(
      'Probe of the documented video-search URL without inventing credentials or scraping.',
    )
    calls.push(unauthenticated.record)
  }

  const experienceParams = new URLSearchParams({
    keyword: options.request,
    count: '10',
    cursor: '0',
  })
  if (credentials.deviceId) experienceParams.set('device_id', credentials.deviceId)

  if (clientToken) {
    const experienceSearch = await callOfficial({
      name: 'experience_search',
      url: `${DOUYIN_EXPERIENCE_SEARCH_URL}?${experienceParams.toString()}`,
      fetchImpl,
      init: { method: 'GET', headers: searchHeaders },
    })
    experienceSearch.record.notes.push(
      'Official experience search sample responses include nickname. They do not document follower count.',
    )
    calls.push(experienceSearch.record)
    searchBodies.push(experienceSearch.body)
  } else {
    calls.push(
      skippedCall(
        'experience_search',
        DOUYIN_EXPERIENCE_SEARCH_URL,
        'Official experience search requires an access-token header.',
      ),
    )
    const unauthenticated = await callOfficial({
      name: 'experience_search_unauthenticated_probe',
      url: `${DOUYIN_EXPERIENCE_SEARCH_URL}?${new URLSearchParams({ keyword: options.request, count: '10' }).toString()}`,
      fetchImpl,
      init: { method: 'GET', headers: { 'content-type': 'application/json' } },
    })
    unauthenticated.record.notes.push(
      'Probe of the documented experience-search URL without inventing credentials or scraping.',
    )
    calls.push(unauthenticated.record)
  }

  const userToken = credentials.accessToken
  if (userToken && credentials.openId) {
    const videoListParams = new URLSearchParams({
      open_id: credentials.openId,
      access_token: userToken,
      cursor: '0',
      count: '10',
    })
    const videoList = await callOfficial({
      name: 'authorized_video_list',
      url: `${DOUYIN_AUTHORIZED_VIDEO_LIST_URL}?${videoListParams.toString()}`,
      fetchImpl,
      init: { method: 'GET' },
    })
    videoList.record.notes.push(
      'Documented video list is the authorized account’s videos, not another channel named by search.',
    )
    calls.push(videoList.record)
    authorizedAccountPosts = postsFromAuthorizedVideoList(videoList.body, credentials.openId)

    const fansParams = new URLSearchParams({
      open_id: credentials.openId,
      access_token: userToken,
      date_type: '7',
    })
    const fans = await callOfficial({
      name: 'authorized_fans',
      url: `${DOUYIN_AUTHORIZED_FANS_URL}?${fansParams.toString()}`,
      fetchImpl,
      init: { method: 'GET' },
    })
    fans.record.notes.push(
      'Documented fan count is the authorized account’s fan count, not another channel’s follower count.',
    )
    calls.push(fans.record)
  } else {
    calls.push(
      skippedCall(
        'authorized_video_list',
        DOUYIN_AUTHORIZED_VIDEO_LIST_URL,
        'Authorized video list needs DOUYIN_ACCESS_TOKEN and DOUYIN_OPEN_ID for the studio account.',
      ),
    )
    calls.push(
      skippedCall(
        'authorized_fans',
        DOUYIN_AUTHORIZED_FANS_URL,
        'Authorized fan count needs DOUYIN_ACCESS_TOKEN and DOUYIN_OPEN_ID for the studio account.',
      ),
    )
    const videoListProbe = await callOfficial({
      name: 'authorized_video_list_unauthenticated_probe',
      url: DOUYIN_AUTHORIZED_VIDEO_LIST_URL,
      fetchImpl,
      init: { method: 'GET' },
    })
    videoListProbe.record.notes.push('Probe of the documented authorized video-list URL without a user token.')
    calls.push(videoListProbe.record)
    const fansProbe = await callOfficial({
      name: 'authorized_fans_unauthenticated_probe',
      url: DOUYIN_AUTHORIZED_FANS_URL,
      fetchImpl,
      init: { method: 'GET' },
    })
    fansProbe.record.notes.push('Probe of the documented authorized fans URL without a user token.')
    calls.push(fansProbe.record)
  }

  return {
    credentialsPresent: presence,
    calls,
    candidates: candidatesFromSearchItems(
      searchBodies.flatMap((body) => extractSearchItems(body)),
      options.request,
    ),
    authorizedAccountPosts,
  }
}
