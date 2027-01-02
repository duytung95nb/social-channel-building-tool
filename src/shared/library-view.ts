import type { CatalogImageRef, CatalogRecord, CatalogRecordType } from './catalog'
import { t } from './i18n'
import type { UpdateRecordResult } from './operations'

export const LIBRARY_RECORD_TYPES = ['products', 'characters', 'styles'] as const

export function libraryTabLabel(recordType: CatalogRecordType): string {
  if (recordType === 'products') return t('library.products')
  if (recordType === 'characters') return t('library.characters')
  return t('library.styles')
}

export function isStudioImageUrl(url: string | undefined): url is string {
  return typeof url === 'string' && /^studio:\/\/local\/catalog\//.test(url)
}

export function catalogImageSrc(image: CatalogImageRef | undefined): string | null {
  if (!image?.url || !isStudioImageUrl(image.url)) return null
  return image.url
}

export function productFormError(input: {
  name: string
  productType: string
  pack?: CatalogImageRef | null
  label?: CatalogImageRef | null
  sizeNote: string
}): string | null {
  if (!input.name.trim()) return t('errors.catalog_name_required')
  if (!input.productType.trim()) return t('errors.catalog_product_type_required')
  if (!input.pack || !input.label || !input.sizeNote.trim()) {
    return t('errors.catalog_product_lock')
  }
  return null
}

export function characterFormError(input: {
  name: string
  faceImages: CatalogImageRef[]
  hairImages: CatalogImageRef[]
  wardrobeImages: CatalogImageRef[]
}): string | null {
  if (!input.name.trim()) return t('errors.catalog_name_required')
  if (input.faceImages.length === 0 || input.hairImages.length === 0 || input.wardrobeImages.length === 0) {
    return t('errors.catalog_character_lock')
  }
  return null
}

export function styleFormError(input: { name: string; description: string }): string | null {
  if (!input.name.trim()) return t('errors.catalog_name_required')
  if (!input.description.trim()) return t('errors.catalog_style_description_required')
  return null
}

export function presentUpdateResult(result: UpdateRecordResult): {
  conflict: boolean
  reload: boolean
  message: string | null
  record: CatalogRecord | null
} {
  if (result.conflict) {
    return {
      conflict: true,
      reload: true,
      message: result.message ?? t('errors.catalog_revision_conflict'),
      record: result.record ?? null,
    }
  }
  if (!result.ok) {
    return {
      conflict: false,
      reload: false,
      message: result.message ?? t('errors.catalog_save_failed'),
      record: result.record ?? null,
    }
  }
  return {
    conflict: false,
    reload: false,
    message: t('library.saved'),
    record: result.record ?? null,
  }
}

export function visibleLibraryRecords(
  records: CatalogRecord[],
  includeArchived: boolean,
): CatalogRecord[] {
  if (includeArchived) return records
  return records.filter((record) => !record.archived)
}
