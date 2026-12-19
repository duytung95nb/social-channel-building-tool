#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version
const archiveName = `carousel-studio-${version}-source.tar.gz`
const outputPath = process.argv[2] ?? join(root, 'dist', archiveName)

const excludeText = readFileSync(join(root, 'packaging/exclude.txt'), 'utf8')
const patterns = excludeText
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line.length > 0 && !line.startsWith('#'))

function normalize(relativePath) {
  return relativePath.replaceAll('\\', '/').replace(/^\.\//, '')
}

function matchesPattern(relativePath, pattern) {
  const path = normalize(relativePath)
  const rule = normalize(pattern)
  if (rule.endsWith('/')) {
    const directory = rule.slice(0, -1)
    return path === directory || path.startsWith(`${directory}/`)
  }
  if (rule.startsWith('*.')) {
    const suffix = rule.slice(1)
    return path.endsWith(suffix) || path.split('/').some((part) => part.endsWith(suffix))
  }
  if (rule.includes('*')) {
    const escaped = rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]*')
    return new RegExp(`^${escaped}$`).test(path) || new RegExp(`(?:^|/)${escaped}$`).test(path)
  }
  return path === rule || path.endsWith(`/${rule}`)
}

function pathIsExcluded(relativePath) {
  return patterns.some((pattern) => matchesPattern(relativePath, pattern))
}

const listed = execFileSync('git', ['ls-files', '-z'], { cwd: root })
  .toString('utf8')
  .split('\0')
  .filter((entry) => entry.length > 0)
  .filter((entry) => !pathIsExcluded(entry))

if (listed.some((entry) => pathIsExcluded(entry))) {
  console.error('Source archive still contains an excluded path.')
  process.exit(1)
}

const staging = mkdtempSync(join(tmpdir(), 'carousel-studio-source-'))
const listFile = join(staging, 'files.txt')
writeFileSync(listFile, `${listed.join('\n')}\n`)

try {
  mkdirSync(dirname(outputPath), { recursive: true })
  execFileSync('tar', ['-czf', outputPath, '-C', root, '-T', listFile], { cwd: root })
  console.info(outputPath)
} finally {
  rmSync(staging, { recursive: true, force: true })
}
