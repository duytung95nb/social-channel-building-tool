import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  catalogImageSrc,
  characterFormError,
  isStudioImageUrl,
  presentUpdateResult,
  productFormError,
  styleFormError,
  visibleLibraryRecords,
} from '../../src/shared/library-view'
import strings from '../../src/shared/locales/vi.json'
import type { CatalogRecord } from '../../src/shared/catalog'

const root = join(import.meta.dirname, '../..')

const pack = {
  key: 'catalog/products/prod-1/aaa.png',
  sha256: 'aaa',
  role: 'pack',
  url: 'studio://local/catalog/products/prod-1/aaa.png',
}
const label = {
  key: 'catalog/products/prod-1/bbb.jpeg',
  sha256: 'bbb',
  role: 'label',
  url: 'studio://local/catalog/products/prod-1/bbb.jpeg',
}

describe('library form and conflict helpers', () => {
  it('rejects a product save missing pack shot, label, or size', () => {
    expect(
      productFormError({
        name: 'Kem chống nắng',
        productType: 'kem chống nắng',
        pack: null,
        label,
        sizeNote: '50 ml',
      }),
    ).toBe(strings.errors.catalog_product_lock)
    expect(
      productFormError({
        name: 'Kem chống nắng',
        productType: 'kem chống nắng',
        pack,
        label: null,
        sizeNote: '50 ml',
      }),
    ).toBe(strings.errors.catalog_product_lock)
    expect(
      productFormError({
        name: 'Kem chống nắng',
        productType: 'kem chống nắng',
        pack,
        label,
        sizeNote: '   ',
      }),
    ).toBe(strings.errors.catalog_product_lock)
  })

  it('allows a packaged product whose type is not hair-care', () => {
    expect(
      productFormError({
        name: 'Kem chống nắng',
        productType: 'kem chống nắng',
        pack,
        label,
        sizeNote: '50 ml',
      }),
    ).toBeNull()
  })

  it('surfaces a stale edit as a conflict that reloads the record', () => {
    const presented = presentUpdateResult({
      ok: false,
      conflict: true,
      message: strings.errors.catalog_revision_conflict,
      record: {
        recordType: 'products',
        id: 'prod-1',
        createdBy: 'profile',
        archived: false,
        revision: 2,
        updatedAt: '2027-01-02T00:00:00.000Z',
        updatedBy: 'profile',
        name: 'Kem chống nắng SPF50',
      },
    })
    expect(presented.conflict).toBe(true)
    expect(presented.reload).toBe(true)
    expect(presented.message).toBe(strings.errors.catalog_revision_conflict)
    expect(presented.record?.revision).toBe(2)
  })

  it('renders catalog images only through the app protocol', () => {
    expect(isStudioImageUrl(pack.url)).toBe(true)
    expect(catalogImageSrc(pack)).toBe(pack.url)
    expect(catalogImageSrc({ ...pack, url: 'file:///tmp/pack.png' })).toBeNull()
    expect(catalogImageSrc({ ...pack, url: 'https://example.test/pack.png' })).toBeNull()
    expect(isStudioImageUrl('/Users/john/catalog/pack.png')).toBe(false)
  })

  it('hides archived records until the operator asks to see them', () => {
    const records: CatalogRecord[] = [
      {
        recordType: 'products',
        id: 'a',
        createdBy: 'p',
        archived: false,
        revision: 1,
        updatedAt: 't',
        updatedBy: 'p',
        name: 'A',
      },
      {
        recordType: 'products',
        id: 'b',
        createdBy: 'p',
        archived: true,
        revision: 2,
        updatedAt: 't',
        updatedBy: 'p',
        name: 'B',
      },
    ]
    expect(visibleLibraryRecords(records, false).map((record) => record.id)).toEqual(['a'])
    expect(visibleLibraryRecords(records, true).map((record) => record.id)).toEqual(['a', 'b'])
  })

  it('keeps character and style required fields', () => {
    expect(
      characterFormError({
        name: 'Lan',
        faceImages: [],
        hairImages: [pack],
        wardrobeImages: [pack],
      }),
    ).toBe(strings.errors.catalog_character_lock)
    expect(styleFormError({ name: 'Studio sáng', description: '' })).toBe(
      strings.errors.catalog_style_description_required,
    )
  })

  it('keeps library copy in the Vietnamese resource and leaves patterns and lessons out', () => {
    const library = readFileSync(join(root, 'src/renderer/src/Library.tsx'), 'utf8')
    const app = readFileSync(join(root, 'src/renderer/src/App.tsx'), 'utf8')
    const css = readFileSync(join(root, 'src/renderer/src/App.css'), 'utf8')
    expect(strings.library.title).toBe('Thư viện')
    expect(strings.library.products).toBe('Sản phẩm')
    expect(strings.library.characters).toBe('Nhân vật')
    expect(strings.library.styles).toBe('Phong cách')
    expect(strings.library.packLabel).toBe('Ảnh bao bì')
    expect(strings.library.labelLabel).toBe('Ảnh nhãn')
    expect(strings.library.sizeLabel).toBe('Kích thước')
    expect(app).toContain("t('library.title')")
    expect(library).toContain("t('library.packLabel')")
    expect(library).toContain("t('library.revisionsTitle')")
    expect(library).toContain('window.studio.records')
    expect(library).toContain('window.studio.revisions')
    expect(library).toContain('window.studio.createUpload')
    expect(library).toContain('window.studio.createRecord')
    expect(library).toContain('window.studio.updateRecord')
    expect(library).toContain('catalogImageSrc')
    expect(library).not.toContain('Thư viện')
    expect(library).not.toContain('file://')
    expect(library).not.toMatch(/pattern|lesson|pinRecord|Brief mới/i)
    expect(app).not.toMatch(/Mẫu đã duyệt|Bài học/)
    expect(css).toContain(':focus-visible')
  })
})
