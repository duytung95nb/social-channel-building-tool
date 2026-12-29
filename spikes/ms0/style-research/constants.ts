export const STYLE_PROMPT_MODEL = 'claude-haiku-5-5'

export const FORBIDDEN_STYLE_MODELS = [
  'claude-sonnet-5-5',
  'claude-opus-5-6',
  'claude-fable-5-2',
] as const

export const DEFAULT_STYLE_CRITERIA = [
  'Camera & POV',
  'Human & behavior',
  'Scene & physics',
  'Capture style',
  'Product interaction',
  'Variation & continuity',
  'Native editing',
] as const

export const MIN_CRITERION_WORDS = 200
export const MAX_CRITERION_WORDS = 300
export const MAX_LISTED_CHANNELS = 10
export const MAX_POSTS_PER_CHANNEL = 3
export const STYLE_RESEARCH_WINDOW_MONTHS = 6
export const DEFAULT_STYLE_RESEARCH_REQUEST = 'top trending in tooth brush marketing now'

export const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages'
export const ANTHROPIC_VERSION = '2023-06-01'

export const DOUYIN_CLIENT_TOKEN_URL = 'https://open.douyin.com/oauth/client_token/'
export const DOUYIN_VIDEO_SEARCH_URL = 'https://open.douyin.com/dy_open_api/v1/search/video/'
export const DOUYIN_EXPERIENCE_SEARCH_URL = 'https://open.douyin.com/dy_open_api/v1/search/experience/'
export const DOUYIN_AUTHORIZED_VIDEO_LIST_URL = 'https://open.douyin.com/video/list/'
export const DOUYIN_AUTHORIZED_FANS_URL = 'https://open.douyin.com/data/external/user/fans/'

export const DOCUMENTED_OFFICIAL_DOUYIN_CALLS = [
  'POST https://open.douyin.com/oauth/client_token/',
  'GET https://open.douyin.com/dy_open_api/v1/search/video/',
  'GET https://open.douyin.com/dy_open_api/v1/search/experience/',
  'GET https://open.douyin.com/video/list/',
  'GET https://open.douyin.com/data/external/user/fans/',
] as const
