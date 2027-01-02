import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '../..')
const fixturesDir = join(root, 'spikes/ms0/fixtures')
const locksDir = join(root, 'spikes/ms0/locks')
const schemaPath = join(fixturesDir, 'brief.schema.json')
const subjectsPath = join(fixturesDir, 'subjects.json')

const LOCK_ROLES = ['pack', 'label', 'reference', 'face', 'hair', 'wardrobe', 'style'] as const
const SOP_HAIR_WORDING = [
  'chủ đề tóc',
  'rụng tóc',
  'haircare',
  'hair routine',
  'nang tóc',
  'chăm sóc tóc',
  'hair',
  'longhair',
]
const IMAGE_EXT = /\.(jpg|jpeg|png|webp|gif|bmp)$/i
const KEY_SHAPE = /(sk-ant-|sk-proj-|sk-[A-Za-z0-9]{20,}|OPENAI_API_KEY\s*=\s*\S+|ANTHROPIC_API_KEY\s*=\s*\S+)/

type Lock = { role: string; filename: string }
type Brief = {
  id: string
  topic: string
  patternNote?: string
  product: { name: string; productType: string; hairCare: boolean }
  character: { name: string }
  style: { name: string }
  locks: Lock[]
}

function briefFiles(): string[] {
  return readdirSync(fixturesDir)
    .filter((name) => /^\d{2}-.+\.json$/.test(name))
    .sort()
}

function readBrief(name: string): Brief {
  return JSON.parse(readFileSync(join(fixturesDir, name), 'utf8')) as Brief
}

function walkFiles(directory: string): string[] {
  if (!existsSync(directory)) return []
  const found: string[] = []
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) found.push(...walkFiles(path))
    else found.push(path)
  }
  return found
}

describe('US-05 fixture briefs and lock images', () => {
  const files = briefFiles()
  const briefs = files.map((name) => ({ name, brief: readBrief(name) }))

  it('keeps twenty brief files the harness can read', () => {
    expect(files).toHaveLength(20)
    expect(existsSync(schemaPath)).toBe(true)
    expect(existsSync(subjectsPath)).toBe(true)
    for (const { name, brief } of briefs) {
      expect(brief.id).toBe(name.replace(/\.json$/, ''))
      expect(brief.topic.length).toBeGreaterThan(0)
      expect(brief.product.name.length).toBeGreaterThan(0)
      expect(brief.product.productType.length).toBeGreaterThan(0)
      expect(typeof brief.product.hairCare).toBe('boolean')
      expect(brief.character.name.length).toBeGreaterThan(0)
      expect(brief.style.name.length).toBeGreaterThan(0)
      expect(brief.locks.length).toBeGreaterThan(0)
      if (brief.patternNote !== undefined) {
        expect(brief.patternNote.length).toBeGreaterThan(0)
      }
    }
  })

  it('marks the SOP hair brief and the non-hair-care brief in the file names', () => {
    expect(files).toContain('01-sop-hair.json')
    expect(files).toContain('02-non-hair-care.json')

    const sop = readBrief('01-sop-hair.json')
    for (const phrase of SOP_HAIR_WORDING) {
      expect(sop.topic).toContain(phrase)
    }
    expect(sop.product.hairCare).toBe(true)

    const nonHair = readBrief('02-non-hair-care.json')
    expect(nonHair.product.hairCare).toBe(false)
    expect(nonHair.product.productType).not.toMatch(/tóc|hair/i)
    expect(nonHair.topic).not.toMatch(/chủ đề tóc|chăm sóc tóc|haircare|hair routine/)
  })

  it('covers 3 products and 3 characters, including one product that is not hair care', () => {
    const products = new Set(briefs.map(({ brief }) => brief.product.name))
    const characters = new Set(briefs.map(({ brief }) => brief.character.name))
    expect(products.size).toBe(3)
    expect(characters.size).toBe(3)
    expect(briefs.some(({ brief }) => brief.product.hairCare === false)).toBe(true)
    expect(briefs.some(({ brief }) => brief.product.hairCare === true)).toBe(true)
  })

  it('lists each lock role by filename and keeps image bytes out of the fixture files', () => {
    const rolesSeen = new Set<string>()
    for (const { brief } of briefs) {
      const filenames = new Set<string>()
      for (const lock of brief.locks) {
        expect(LOCK_ROLES).toContain(lock.role)
        expect(lock.filename).toMatch(/^[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$/)
        expect(filenames.has(lock.filename)).toBe(false)
        filenames.add(lock.filename)
        rolesSeen.add(lock.role)
      }
      expect(brief.locks.some((lock) => lock.role === 'pack')).toBe(true)
      expect(brief.locks.some((lock) => lock.role === 'face')).toBe(true)
      expect(brief.locks.some((lock) => lock.role === 'hair')).toBe(true)
      expect(brief.locks.some((lock) => lock.role === 'wardrobe')).toBe(true)
      expect(brief.locks.some((lock) => lock.role === 'style')).toBe(true)
    }
    expect([...rolesSeen].sort()).toEqual([...LOCK_ROLES].sort())

    for (const path of walkFiles(fixturesDir)) {
      expect(IMAGE_EXT.test(path)).toBe(false)
      const text = readFileSync(path, 'utf8')
      expect(text).not.toMatch(KEY_SHAPE)
      expect(text).not.toMatch(/data:image\//)
    }
  })

  it('keeps lock images in the ignored US-02 directory and out of git', () => {
    const gitignore = readFileSync(join(root, '.gitignore'), 'utf8')
    expect(gitignore).toContain('spikes/ms0/locks/')

    const ignored = execFileSync('git', ['check-ignore', '-v', 'spikes/ms0/locks/product-1-pack.jpg'], {
      cwd: root,
      encoding: 'utf8',
    })
    expect(ignored).toContain('spikes/ms0/locks/')

    const tracked = execFileSync('git', ['ls-files', 'spikes/ms0'], {
      cwd: root,
      encoding: 'utf8',
    })
    const trackedPaths = tracked.split('\n').filter(Boolean)
    expect(trackedPaths.some((path) => path.startsWith('spikes/ms0/locks/'))).toBe(false)
    expect(
      trackedPaths
        .filter((path) => IMAGE_EXT.test(path))
        .every((path) => path.startsWith('spikes/ms0/sample-execution/')),
    ).toBe(true)

    if (existsSync(locksDir)) {
      const expected = new Set(
        briefs.flatMap(({ brief }) => brief.locks.map((lock) => lock.filename)),
      )
      for (const name of readdirSync(locksDir)) {
        if (name.startsWith('.')) continue
        expect(expected.has(name)).toBe(true)
      }
    }
  })

  it('does not let app source import the MS-0 fixtures', () => {
    const srcFiles = walkFiles(join(root, 'src')).filter((path) => /\.(ts|tsx|js|mjs)$/.test(path))
    expect(srcFiles.length).toBeGreaterThan(0)
    for (const path of srcFiles) {
      const text = readFileSync(path, 'utf8')
      expect(text).not.toContain('spikes/ms0')
      expect(text).not.toContain('spikes\\ms0')
    }
  })
})
