import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(),
  },
  dialog: {
    showOpenDialog: vi.fn(),
  },
}))

import { app } from 'electron'
import {
  createRecord,
  createUpload,
  readCatalogRecord,
  setCatalogFilePickerForTests,
  updateRecord,
} from '../../src/main/catalog'
import { closeDb, getDb } from '../../src/main/db'
import { createProfile } from '../../src/main/profile'
import { CATALOG_UPLOAD_MAX_BYTES } from '../../src/shared/catalog'
import strings from '../../src/shared/locales/vi.json'

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)
const JPEG_1X1 = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
)
const WEBP_1X1 = Buffer.from('UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAAAfQ//73v/+BiQA=', 'base64')
const GIF_BYTES = Buffer.from('GIF89a\x01\x00\x01\x00\x00\x00\x00;', 'binary')

function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex')
}

async function upload(
  recordType: 'products' | 'characters' | 'styles',
  recordId: string,
  bytes: Buffer,
) {
  return createUpload({ recordType, recordId }, { bytes })
}

describe('catalog products, characters, and styles', () => {
  let tempDir: string

  beforeEach(() => {
    closeDb()
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-catalog-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
    setCatalogFilePickerForTests(null)
    createProfile('Trân')
  })

  afterEach(() => {
    closeDb()
    setCatalogFilePickerForTests(null)
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('accepts png, jpeg, and webp and writes a content-addressed catalog path', async () => {
    const png = await upload('products', 'prod-png', PNG_1X1)
    const jpeg = await upload('products', 'prod-jpeg', JPEG_1X1)
    const webp = await upload('products', 'prod-webp', WEBP_1X1)

    expect(png.key).toBe(`catalog/products/prod-png/${sha256(PNG_1X1)}.png`)
    expect(jpeg.key).toBe(`catalog/products/prod-jpeg/${sha256(JPEG_1X1)}.jpeg`)
    expect(webp.key).toBe(`catalog/products/prod-webp/${sha256(WEBP_1X1)}.webp`)
    expect(png.url).toBe(`studio://local/${png.key}`)
    expect(png.url).not.toContain(tempDir)
    expect(existsSync(join(tempDir, png.key!))).toBe(true)
    expect(readFileSync(join(tempDir, png.key!)).equals(PNG_1X1)).toBe(true)
  })

  it('rejects a type other than png, jpeg, or webp and a file over the 10 MB proposal', async () => {
    const badType = await upload('products', 'prod-gif', GIF_BYTES)
    expect(badType.key).toBeUndefined()
    expect(badType.message).toBe(strings.errors.catalog_upload_type)

    const oversized = Buffer.concat([PNG_1X1, Buffer.alloc(CATALOG_UPLOAD_MAX_BYTES)])
    const tooLarge = await upload('products', 'prod-big', oversized)
    expect(tooLarge.key).toBeUndefined()
    expect(tooLarge.message).toBe(strings.errors.catalog_upload_too_large)
    expect(existsSync(join(tempDir, 'catalog/products/prod-big'))).toBe(false)
  })

  it('does not overwrite an existing hash when the same bytes are uploaded again', async () => {
    const first = await upload('products', 'prod-same', PNG_1X1)
    const path = join(tempDir, first.key!)
    const before = statSync(path)
    const original = readFileSync(path)

    await new Promise((resolve) => setTimeout(resolve, 25))
    const second = await upload('products', 'prod-same', PNG_1X1)
    const after = statSync(path)

    expect(second.key).toBe(first.key)
    expect(readFileSync(path).equals(original)).toBe(true)
    expect(after.mtimeMs).toBe(before.mtimeMs)
    expect(after.ino).toBe(before.ino)
  })

  it('does not save a product when the upload failed', async () => {
    const failed = await upload('products', 'prod-missing', GIF_BYTES)
    expect(failed.key).toBeUndefined()

    const saved = createRecord({
      recordType: 'products',
      id: 'prod-missing',
      name: 'Kem chống nắng',
      productType: 'kem chống nắng',
      packagedGood: true,
      createdBy: 'renderer-forged',
      lock: {
        images: [
          { key: 'catalog/products/prod-missing/deadbeef.png', sha256: 'deadbeef', role: 'pack' },
          { key: 'catalog/products/prod-missing/deadbeef.png', sha256: 'deadbeef', role: 'label' },
        ],
        sizeNote: '50 ml',
      },
    })

    expect(saved.ok).toBe(false)
    expect(saved.message).toBe(strings.errors.catalog_image_missing)
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM products').get()).toEqual({ count: 0 })
  })

  it('rejects a product save missing pack shot, label, or size', async () => {
    const pack = await upload('products', 'prod-lock', PNG_1X1)
    const label = await upload('products', 'prod-lock', JPEG_1X1)
    const base = {
      recordType: 'products' as const,
      id: 'prod-lock',
      name: 'Dầu gội',
      productType: 'dầu gội',
      packagedGood: true,
    }

    const missingPack = createRecord({
      ...base,
      lock: {
        images: [{ key: label.key!, sha256: label.sha256!, role: 'label' }],
        sizeNote: '200 ml',
      },
    })
    const missingLabel = createRecord({
      ...base,
      lock: {
        images: [{ key: pack.key!, sha256: pack.sha256!, role: 'pack' }],
        sizeNote: '200 ml',
      },
    })
    const missingSize = createRecord({
      ...base,
      lock: {
        images: [
          { key: pack.key!, sha256: pack.sha256!, role: 'pack' },
          { key: label.key!, sha256: label.sha256!, role: 'label' },
        ],
        sizeNote: '   ',
      },
    })

    expect(missingPack.ok).toBe(false)
    expect(missingLabel.ok).toBe(false)
    expect(missingSize.ok).toBe(false)
    expect(missingPack.message).toBe(strings.errors.catalog_product_lock)
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM products').get()).toEqual({ count: 0 })
  })

  it('saves a non-hair-care packaged product and ignores renderer createdBy', async () => {
    const pack = await upload('products', 'prod-sun', PNG_1X1)
    const label = await upload('products', 'prod-sun', JPEG_1X1)
    const profile = getDb().prepare('SELECT id FROM profile').get() as { id: string }

    const saved = createRecord({
      recordType: 'products',
      id: 'prod-sun',
      name: 'Kem chống nắng',
      productType: 'kem chống nắng',
      packagedGood: true,
      createdBy: 'someone-else',
      lock: {
        images: [
          { key: pack.key!, sha256: pack.sha256!, role: 'pack' },
          { key: label.key!, sha256: label.sha256!, role: 'label' },
        ],
        sizeNote: '50 ml',
      },
    })

    expect(saved.ok).toBe(true)
    expect(saved.record?.createdBy).toBe(profile.id)
    expect(saved.record?.createdBy).not.toBe('someone-else')
    expect(saved.record?.productType).toBe('kem chống nắng')
    expect(saved.record?.lock?.images[0]?.url).toMatch(/^studio:\/\/local\/catalog\/products\//)
    expect(JSON.stringify(saved.record)).not.toContain(tempDir)
  })

  it('rejects a product that is not a packaged good', async () => {
    const pack = await upload('products', 'prod-service', PNG_1X1)
    const label = await upload('products', 'prod-service', JPEG_1X1)
    const saved = createRecord({
      recordType: 'products',
      id: 'prod-service',
      name: 'Tư vấn',
      productType: 'dịch vụ',
      packagedGood: false,
      lock: {
        images: [
          { key: pack.key!, sha256: pack.sha256!, role: 'pack' },
          { key: label.key!, sha256: label.sha256!, role: 'label' },
        ],
        sizeNote: '1 buổi',
      },
    })
    expect(saved.ok).toBe(false)
    expect(saved.message).toBe(strings.errors.catalog_not_packaged)
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM products').get()).toEqual({ count: 0 })
  })

  it('returns a conflict for a stale revision and does not write', async () => {
    const pack = await upload('products', 'prod-rev', PNG_1X1)
    const label = await upload('products', 'prod-rev', JPEG_1X1)
    const created = createRecord({
      recordType: 'products',
      id: 'prod-rev',
      name: 'Kem chống nắng',
      productType: 'kem chống nắng',
      packagedGood: true,
      lock: {
        images: [
          { key: pack.key!, sha256: pack.sha256!, role: 'pack' },
          { key: label.key!, sha256: label.sha256!, role: 'label' },
        ],
        sizeNote: '50 ml',
      },
    })
    expect(created.ok).toBe(true)

    const first = updateRecord({
      recordType: 'products',
      id: 'prod-rev',
      expectedRevision: 1,
      name: 'Kem chống nắng SPF50',
    })
    expect(first.ok).toBe(true)
    expect(first.record?.revision).toBe(2)

    const stale = updateRecord({
      recordType: 'products',
      id: 'prod-rev',
      expectedRevision: 1,
      name: 'Tên cũ',
    })
    expect(stale.ok).toBe(false)
    expect(stale.conflict).toBe(true)
    expect(stale.message).toBe(strings.errors.catalog_revision_conflict)

    const row = getDb().prepare('SELECT name, revision FROM products WHERE id = ?').get('prod-rev') as {
      name: string
      revision: number
    }
    expect(row).toEqual({ name: 'Kem chống nắng SPF50', revision: 2 })
    const revisions = getDb()
      .prepare('SELECT revision FROM recordRevisions WHERE recordId = ? ORDER BY revision')
      .all('prod-rev') as { revision: number }[]
    expect(revisions.map((item) => item.revision)).toEqual([1, 2])
  })

  it('archives a record and stores characters and a manual style', async () => {
    const pack = await upload('products', 'prod-arch', PNG_1X1)
    const label = await upload('products', 'prod-arch', JPEG_1X1)
    createRecord({
      recordType: 'products',
      id: 'prod-arch',
      name: 'Kem chống nắng',
      productType: 'kem chống nắng',
      packagedGood: true,
      lock: {
        images: [
          { key: pack.key!, sha256: pack.sha256!, role: 'pack' },
          { key: label.key!, sha256: label.sha256!, role: 'label' },
        ],
        sizeNote: '50 ml',
      },
    })
    const archived = updateRecord({
      recordType: 'products',
      id: 'prod-arch',
      expectedRevision: 1,
      archived: true,
    })
    expect(archived.ok).toBe(true)
    expect(archived.record?.archived).toBe(true)

    const face = await upload('characters', 'char-1', PNG_1X1)
    const hair = await upload('characters', 'char-1', JPEG_1X1)
    const wardrobe = await upload('characters', 'char-1', WEBP_1X1)
    const character = createRecord({
      recordType: 'characters',
      id: 'char-1',
      name: 'Lan',
      face: { images: [{ key: face.key!, sha256: face.sha256! }], description: 'mặt tròn' },
      hair: { images: [{ key: hair.key!, sha256: hair.sha256! }], description: 'tóc dài' },
      wardrobe: { images: [{ key: wardrobe.key!, sha256: wardrobe.sha256! }], description: 'áo trắng' },
    })
    expect(character.ok).toBe(true)

    const styleImage = await upload('styles', 'style-1', PNG_1X1)
    const style = createRecord({
      recordType: 'styles',
      id: 'style-1',
      name: 'Studio sáng',
      description: 'ánh sáng cửa sổ',
      referenceImages: [{ key: styleImage.key!, sha256: styleImage.sha256! }],
      kind: 'manual',
    })
    expect(style.ok).toBe(true)
    expect(style.record?.kind).toBe('manual')
    expect(readCatalogRecord('styles', 'style-1')?.kind).toBe('manual')
  })

  it('does not cap the catalog at 30 products', async () => {
    for (let index = 1; index <= 31; index += 1) {
      const id = `prod-${index}`
      const pack = await upload('products', id, PNG_1X1)
      const labelBytes = Buffer.concat([JPEG_1X1, Buffer.from([index])])
      const label = await upload('products', id, labelBytes)
      const saved = createRecord({
        recordType: 'products',
        id,
        name: `Sản phẩm ${index}`,
        productType: index === 31 ? 'kem chống nắng' : 'dầu gội',
        packagedGood: true,
        lock: {
          images: [
            { key: pack.key!, sha256: pack.sha256!, role: 'pack' },
            { key: label.key!, sha256: label.sha256!, role: 'label' },
          ],
          sizeNote: `${index} ml`,
        },
      })
      expect(saved.ok).toBe(true)
    }
    expect(getDb().prepare('SELECT COUNT(*) AS count FROM products').get()).toEqual({ count: 31 })
  })
})
