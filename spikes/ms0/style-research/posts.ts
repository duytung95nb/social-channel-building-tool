import { MAX_POSTS_PER_CHANNEL, STYLE_RESEARCH_WINDOW_MONTHS } from './constants.ts'

export type PostFormat = 'clip' | 'carousel'

export type ResearchPost = {
  postId: string
  channelId: string
  format: PostFormat
  url?: string
  publishedAt: string
  viewCount: number
  likeCount: number
  commentCount: number
  shareCount: number
  saveCount?: number
  caption?: string
}

export type DouyinMetricNames = {
  play_count?: number
  view_count?: number
  digg_count?: number
  like_count?: number
  comment_count?: number
  share_count?: number
  collect_count?: number
  save_count?: number
}

export type KeptPostsResult = {
  kept: ResearchPost[]
  candidateCount: number
  shortfall: number
}

export function windowStart(runStartedAt: Date): Date {
  const start = new Date(runStartedAt.getTime())
  start.setMonth(start.getMonth() - STYLE_RESEARCH_WINDOW_MONTHS)
  return start
}

export function publishedInPreviousSixMonths(publishedAt: Date, runStartedAt: Date): boolean {
  if (Number.isNaN(publishedAt.getTime()) || Number.isNaN(runStartedAt.getTime())) return false
  return publishedAt.getTime() >= windowStart(runStartedAt).getTime() && publishedAt.getTime() <= runStartedAt.getTime()
}

export function viewsFromDouyin(metrics: DouyinMetricNames): number {
  if (typeof metrics.play_count === 'number') return metrics.play_count
  if (typeof metrics.view_count === 'number') return metrics.view_count
  return 0
}

export function likesFromDouyin(metrics: DouyinMetricNames): number {
  if (typeof metrics.digg_count === 'number') return metrics.digg_count
  if (typeof metrics.like_count === 'number') return metrics.like_count
  return 0
}

export function savesFromDouyin(metrics: DouyinMetricNames): number | undefined {
  if (typeof metrics.collect_count === 'number') return metrics.collect_count
  if (typeof metrics.save_count === 'number') return metrics.save_count
  return undefined
}

export function engagementRateByViews(post: ResearchPost): number {
  if (post.viewCount <= 0) return 0
  const saves = post.saveCount ?? 0
  return (post.likeCount + post.commentCount + post.shareCount + saves) / post.viewCount
}

export function rankViralPosts(posts: ResearchPost[]): ResearchPost[] {
  return [...posts].sort((left, right) => {
    if (right.viewCount !== left.viewCount) return right.viewCount - left.viewCount
    const rateDelta = engagementRateByViews(right) - engagementRateByViews(left)
    if (rateDelta !== 0) return rateDelta
    if (right.shareCount !== left.shareCount) return right.shareCount - left.shareCount
    return left.postId.localeCompare(right.postId)
  })
}

export function keepViralPosts(posts: ResearchPost[], runStartedAt: Date): KeptPostsResult {
  const candidates = posts.filter((post) => {
    if (post.format !== 'clip' && post.format !== 'carousel') return false
    return publishedInPreviousSixMonths(new Date(post.publishedAt), runStartedAt)
  })
  const kept = rankViralPosts(candidates).slice(0, MAX_POSTS_PER_CHANNEL)
  return {
    kept,
    candidateCount: candidates.length,
    shortfall: Math.max(0, MAX_POSTS_PER_CHANNEL - kept.length),
  }
}
