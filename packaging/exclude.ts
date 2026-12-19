import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export function readExcludePatterns(root: string): string[] {
  const text = readFileSync(join(root, 'packaging/exclude.txt'), 'utf8')
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'))
}

function normalize(relativePath: string): string {
  return relativePath.replaceAll('\\', '/').replace(/^\.\//, '')
}

function matchesPattern(relativePath: string, pattern: string): boolean {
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

export function pathIsExcluded(relativePath: string, patterns: string[]): boolean {
  return patterns.some((pattern) => matchesPattern(relativePath, pattern))
}

export function electronBuilderExcludeGlobs(patterns: string[]): string[] {
  const globs = new Set<string>()
  for (const pattern of patterns) {
    const rule = normalize(pattern)
    if (rule.endsWith('/')) {
      const directory = rule.slice(0, -1)
      globs.add(`!${directory}`)
      globs.add(`!${directory}/**`)
      continue
    }
    if (rule.startsWith('*.')) {
      globs.add(`!**/${rule}`)
      globs.add(`!${rule}`)
      continue
    }
    if (rule.includes('*')) {
      globs.add(`!**/${rule}`)
      globs.add(`!${rule}`)
      continue
    }
    globs.add(`!${rule}`)
    globs.add(`!**/${rule}`)
  }
  return [...globs]
}
