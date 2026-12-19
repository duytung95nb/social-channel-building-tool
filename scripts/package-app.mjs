#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const builderConfig = readFileSync(join(root, 'electron-builder.yml'), 'utf8')
const excludeText = readFileSync(join(root, 'packaging/exclude.txt'), 'utf8')
const patterns = excludeText
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line.length > 0 && !line.startsWith('#'))

for (const pattern of patterns) {
  const needle = pattern.endsWith('/') ? pattern.slice(0, -1) : pattern
  if (!builderConfig.includes(needle)) {
    console.error(`electron-builder.yml does not exclude ${pattern} from packaging/exclude.txt`)
    process.exit(1)
  }
}

if (/identity:\s*(?!null)/.test(builderConfig) && !builderConfig.includes('identity: null')) {
  console.error('electron-builder.yml must leave mac identity null (unsigned).')
  process.exit(1)
}

const args = process.argv.slice(2)
if (args.length === 0) {
  console.error('Usage: node scripts/package-app.mjs --mac|--win [--arm64|--x64]')
  process.exit(1)
}

if (args.includes('--x64') && args.includes('--mac')) {
  console.warn('Intel macOS is not a Phase 1 target. Skipping.')
  process.exit(0)
}

const env = {
  ...process.env,
  CSC_IDENTITY_AUTO_DISCOVERY: 'false',
}
delete env.CSC_LINK
delete env.CSC_KEY_PASSWORD
delete env.APPLE_ID
delete env.APPLE_APP_SPECIFIC_PASSWORD
delete env.APPLE_TEAM_ID

const builderCli = join(root, 'node_modules', 'electron-builder', 'cli.js')
const result = spawnSync(
  process.execPath,
  [builderCli, '--config', 'electron-builder.yml', '--publish', 'never', ...args],
  { cwd: root, env, stdio: 'inherit' },
)

if (result.error) {
  console.error(result.error.message)
  process.exit(1)
}

process.exit(result.status ?? 1)
