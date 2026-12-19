import { resolve, sep } from 'node:path'

/**
 * Resolves a studio:// path to an absolute filesystem path.
 * Returns the path if it is within the userDataPath, otherwise returns null.
 */
export function resolveStudioPath(userDataPath: string, relativePath: string): string | null {
  const root = resolve(userDataPath)
  const trimmed = relativePath.replace(/^[/\\]+/, '')
  const absolutePath = resolve(root, trimmed)
  const rootPrefix = root.endsWith(sep) ? root : `${root}${sep}`

  if (absolutePath !== root && !absolutePath.startsWith(rootPrefix)) {
    return null
  }

  return absolutePath
}
