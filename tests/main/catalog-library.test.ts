import { mkdtempSync, rmSync } from 'node:fs'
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
  listRecords,
  listRevisions,
  updateRecord,
} from '../../src/main/catalog'
import { closeDb, getDb } from '../../src/main/db'
import { createProfile } from '../../src/main/profile'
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

async function upload(
  recordType: 'products' | 'characters' | 'styles',
  recordId: string,
  bytes: Buffer,
) {
  return createUpload({ recordType, recordId }, { bytes })
}

describe('library records and revisions', () => {
  let tempDir: string

  beforeEach(() => {
    closeDb()
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-library-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)
    createProfile('Trân')
  })

  afterEach(() => {
    closeDb()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('lists products, characters, and styles with studio image URLs', async () => {
    const pack = await upload('products', 'prod-sun', PNG_1X1)
    const label = await upload('products', 'prod-sun', JPEG_1X1)
    const created = createRecord({
      recordType: 'products',
      id: 'prod-sun',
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

    const face = await upload('characters', 'char-1', PNG_1X1)
    const hair = await upload('characters', 'char-1', JPEG_1X1)
    const wardrobe = await upload('characters', 'char-1', WEBP_1X1)
    expect(
      createRecord({
        recordType: 'characters',
        id: 'char-1',
        name: 'Lan',
        face: { images: [{ key: face.key!, sha256: face.sha256! }], description: 'mặt tròn' },
        hair: { images: [{ key: hair.key!, sha256: hair.sha256! }], description: 'tóc dài' },
        wardrobe: {
          images: [{ key: wardrobe.key!, sha256: wardrobe.sha256! }],
          description: 'áo trắng',
        },
      }).ok,
    ).toBe(true)

    const styleImage = await upload('styles', 'style-1', PNG_1X1)
    expect(
      createRecord({
        recordType: 'styles',
        id: 'style-1',
        name: 'Studio sáng',
        description: 'ánh sáng cửa sổ',
        referenceImages: [{ key: styleImage.key!, sha256: styleImage.sha256! }],
        kind: 'manual',
      }).ok,
    ).toBe(true)

    const products = listRecords({ recordType: 'products' })
    const characters = listRecords({ recordType: 'characters' })
    const styles = listRecords({ recordType: 'styles' })

    expect(products.ok).toBe(true)
    expect(products.records?.map((record) => record.name)).toEqual(['Kem chống nắng'])
    expect(products.records?.[0]?.productType).toBe('kem chống nắng')
    expect(products.records?.[0]?.lock?.images[0]?.url).toMatch(/^studio:\/\/local\/catalog\/products\//)
    expect(JSON.stringify(products)).not.toContain(tempDir)

    expect(characters.records?.map((record) => record.name)).toEqual(['Lan'])
    expect(characters.records?.[0]?.face?.images[0]?.url).toMatch(
      /^studio:\/\/local\/catalog\/characters\//,
    )
    expect(styles.records?.map((record) => record.name)).toEqual(['Studio sáng'])
    expect(styles.records?.[0]?.kind).toBe('manual')
  })

  it('hides an archived product until includeArchived is set', async () => {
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

    expect(listRecords({ recordType: 'products' }).records).toEqual([])
    const withArchived = listRecords({ recordType: 'products', includeArchived: true })
    expect(withArchived.records).toHaveLength(1)
    expect(withArchived.records?.[0]?.archived).toBe(true)
  })

  it('returns prior revisions after an edit and a conflict for a stale save', async () => {
    const pack = await upload('products', 'prod-rev', PNG_1X1)
    const label = await upload('products', 'prod-rev', JPEG_1X1)
    createRecord({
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
    const edited = updateRecord({
      recordType: 'products',
      id: 'prod-rev',
      expectedRevision: 1,
      name: 'Kem chống nắng SPF50',
    })
    expect(edited.ok).toBe(true)

    const revisions = listRevisions({ recordType: 'products', recordId: 'prod-rev' })
    expect(revisions.ok).toBe(true)
    expect(revisions.revisions?.map((item) => item.revision)).toEqual([1, 2])
    expect(revisions.revisions?.[1]?.changes).toMatchObject({ name: 'Kem chống nắng SPF50' })
    expect(JSON.stringify(revisions)).not.toContain(tempDir)

    const stale = updateRecord({
      recordType: 'products',
      id: 'prod-rev',
      expectedRevision: 1,
      name: 'Tên cũ',
    })
    expect(stale.ok).toBe(false)
    expect(stale.conflict).toBe(true)
    expect(stale.message).toBe(strings.errors.catalog_revision_conflict)
    expect(stale.record?.name).toBe('Kem chống nắng SPF50')
    expect(getDb().prepare('SELECT name FROM products WHERE id = ?').get('prod-rev')).toEqual({
      name: 'Kem chống nắng SPF50',
    })
  })

  it('refuses list and revision reads before a profile exists', () => {
    closeDb()
    rmSync(tempDir, { recursive: true, force: true })
    tempDir = mkdtempSync(join(tmpdir(), 'carousel-studio-library-empty-'))
    vi.mocked(app.getPath).mockReturnValue(tempDir)

    expect(listRecords({ recordType: 'products' }).message).toBe(
      strings.errors.catalog_profile_required,
    )
    expect(listRevisions({ recordType: 'products', recordId: 'prod-1' }).message).toBe(
      strings.errors.catalog_profile_required,
    )
  })
})
