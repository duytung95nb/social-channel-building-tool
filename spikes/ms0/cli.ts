import { readProviderKeys } from './env.ts'
import { formatCliError, runVal03, runVal04 } from './run.ts'

function usage(): never {
  console.error('Usage: node --experimental-strip-types spikes/ms0/cli.ts <script|render>')
  process.exit(1)
}

const command = process.argv[2]
if (command !== 'script' && command !== 'render') usage()

let keys: ReturnType<typeof readProviderKeys> | undefined
try {
  if (command === 'script') {
    keys = readProviderKeys(process.env, { anthropic: true, openai: false })
    const records = await runVal03({ keys })
    console.log(`VAL-03 wrote ${records.length} script files under spikes/ms0/output/val-03/`)
  } else {
    keys = readProviderKeys()
    const metrics = await runVal04({ keys })
    console.log(`VAL-04 wrote ${metrics.length} slide JPEGs under spikes/ms0/output/val-04/`)
  }
} catch (error) {
  console.error(formatCliError(error, keys))
  process.exit(1)
}
