import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const spikeDir = dirname(fileURLToPath(import.meta.url))
export const repoRoot = join(spikeDir, '../..')
export const fixturesDir = join(spikeDir, 'fixtures')
export const locksDir = join(spikeDir, 'locks')
export const outputDir = join(spikeDir, 'output')
export const promptPath = join(repoRoot, 'prompts/carousel/script.vi.md')
export const modelConfigPath = join(repoRoot, 'config/model-config.v1.json')

export const REQUEST_SIZE = '1152x2048'
export const REQUEST_WIDTH = 1152
export const REQUEST_HEIGHT = 2048
export const OUTPUT_WIDTH = 1080
export const OUTPUT_HEIGHT = 1920
export const JPEG_QUALITY = 80
export const MAX_REFERENCES = 16
export const MIN_SLIDES = 2
export const MAX_SLIDES = 20
export const FALLBACK_WIDTH = 1024
export const FALLBACK_HEIGHT = 1536

export const VAL04_BRIEF_IDS = [
  '01-sop-hair',
  '03-hair-shampoo-linh',
  '04-hair-shampoo-ha',
  '05-hair-serum-mai',
  '06-hair-serum-linh',
  '07-hair-serum-ha',
  '02-non-hair-care',
  '08-sunscreen-linh',
  '09-sunscreen-ha',
] as const
