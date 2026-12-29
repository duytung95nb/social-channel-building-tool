import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import type { ListedChannel } from './style-research/channels.ts'
import { DEFAULT_STYLE_RESEARCH_REQUEST } from './style-research/constants.ts'
import {
  formatStyleResearchCliError,
  runStyleResearchSpike,
} from './style-research/run.ts'

function usage(): never {
  console.error(
    'Usage: node --experimental-strip-types spikes/ms0/style-research-cli.ts [--request <text>] [--approve <name,name>]',
  )
  process.exit(1)
}

function readFlag(flag: string): string | undefined {
  const index = process.argv.indexOf(flag)
  if (index === -1) return undefined
  const value = process.argv[index + 1]
  if (!value || value.startsWith('--')) usage()
  return value
}

async function waitForTwoApprovals(listed: ListedChannel[]): Promise<string[]> {
  console.log('Listed channels:')
  for (const channel of listed) {
    console.log(
      `- ${channel.identity} | followers ${channel.followerCount} | ${channel.matchReason}`,
    )
  }
  const reader = createInterface({ input: stdin, output: stdout })
  try {
    const answer = await reader.question('Name two approved channels, comma-separated: ')
    return answer.split(',').map((name) => name.trim()).filter((name) => name.length > 0)
  } finally {
    reader.close()
  }
}

const request = readFlag('--request') ?? DEFAULT_STYLE_RESEARCH_REQUEST
const approveFlag = readFlag('--approve')
const approvedNames = approveFlag
  ? approveFlag.split(',').map((name) => name.trim()).filter((name) => name.length > 0)
  : undefined

let anthropicApiKey: string | undefined
try {
  anthropicApiKey = process.env.ANTHROPIC_API_KEY?.trim()
  const result = await runStyleResearchSpike({
    request,
    approvedNames,
    waitForApprovals: approvedNames ? undefined : waitForTwoApprovals,
    anthropicApiKey,
  })
  if (result.stoppedBecause) {
    console.log(`VAL-17 harness recorded a fail: ${result.stoppedBecause}`)
  } else {
    console.log(
      `VAL-17 harness wrote ${result.channelResults.length} channel prompt(s) with ${result.model}.`,
    )
  }
  console.log(`Output for US-52 is under ${result.outputDir}`)
} catch (error) {
  console.error(formatStyleResearchCliError(error, anthropicApiKey))
  process.exit(1)
}
