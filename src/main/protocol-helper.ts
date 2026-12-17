import { normalize, resolve, sep } from 'node:path'

/**
 * Resolves a studio:// path to an absolute filesystem path.
 * Returns the path if it is within the userDataPath, otherwise returns null.
 */
export function resolveStudioPath(userDataPath: string, relativePath: string): string | null {
  // Ensure we have an absolute path that is normalized
  const absolutePath = normalize(
    resolve(userDataPath, relativePath.startsWith('/') ? relativePath.slice(1) : relativePath),
  )

  // Security: reject traversal and paths outside userData
  if (!absolutePath.startsWith(userDataPath + sep) && absolutePath !== userDataPath) {
    return null
  }

  return absolutePath
}
