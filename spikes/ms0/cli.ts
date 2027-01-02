import { readProviderKeys } from './env.ts'
import { formatCliError, runVal03, runVal04 } from './run.ts'
import { runVal17Harness } from './style-research-run.ts'

function usage(): never {
  console.error('Usage: node --experimental-strip-types spikes/ms0/cli.ts <script|render|style-research>')
  process.exit(1)
}

const command = process.argv[2]
if (command !== 'script' && command !== 'render' && command !== 'style-research') usage()

let keys: ReturnType<typeof readProviderKeys> | undefined
try {
  if (command === 'script') {
    keys = readProviderKeys(process.env, { anthropic: true, openai: false })
    const records = await runVal03({ keys })
    console.log(`VAL-03 wrote ${records.length} script files under spikes/ms0/output/val-03/`)
  } else if (command === 'render') {
    keys = readProviderKeys()
    const metrics = await runVal04({ keys })
    console.log(`VAL-04 wrote ${metrics.length} slide JPEGs under spikes/ms0/output/val-04/`)
  } else {
    keys = readProviderKeys(process.env, { anthropic: true, openai: false })
    const records = await runVal17Harness({ keys })
    const failed = records.flatMap((record) => record.writes.filter((write) => write.status === 'failed'))
    for (const record of records) {
      console.log(
        `VAL-17 ${record.runId}: attached ${record.attachedCount}, wrote ${record.promptCount} prompt(s) with ${record.model}`,
      )
    }
    if (failed.length > 0) {
      throw new Error(`VAL-17 recorded ${failed.length} failed prompt write(s).`)
    }
    console.log('VAL-17 wrote style-research harness output under spikes/ms0/output/val-17/')
  }
} catch (error) {
  console.error(formatCliError(error, keys))
  process.exit(1)
}
