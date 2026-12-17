/**
 * Converts a string into a pure ASCII slug suitable for file paths.
 * Strips Vietnamese diacritics, converts to lowercase, and replaces unsafe characters with hyphens.
 */
export function slugify(input: string): string {
  if (!input) return ''

  // 1. Convert to lowercase
  let str = input.toLowerCase()

  // 2. Remove Vietnamese diacritics
  // Source: https://stackoverflow.com/a/37511463
  str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

  // 3. Handle special Vietnamese characters that NFD might miss
  const map: Record<string, string> = {
    đ: 'd',
  }
  for (const key in map) {
    str = str.replace(new RegExp(key, 'g'), map[key])
  }

  // 4. Replace unsafe characters with hyphens
  // Keep only alphanumeric and hyphens
  str = str.replace(/[^a-z0-9]+/g, '-')

  // 5. Trim hyphens from start and end
  str = str.replace(/^-+|-+$/g, '')

  return str
}
