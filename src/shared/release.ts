/** Public GitHub Release of this public repository (SD-27). No access token. */
export const githubOwner = 'duytung95nb'
export const githubRepo = 'social-channel-building-tool'

export function releaseTagForVersion(version: string): string {
  return version.startsWith('v') ? version : `v${version}`
}

export function sourceArchiveName(version: string): string {
  return `carousel-studio-${version}-source.tar.gz`
}

export function sourceUrlForVersion(version: string): string {
  const tag = releaseTagForVersion(version)
  return `https://github.com/${githubOwner}/${githubRepo}/releases/download/${tag}/${sourceArchiveName(version)}`
}

export function isPublishedSourceUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'github.com' &&
      parsed.pathname.startsWith(`/${githubOwner}/${githubRepo}/releases/download/`)
    )
  } catch {
    return false
  }
}
