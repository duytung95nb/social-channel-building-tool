export const CATALOG_RECORD_TYPES = ['products', 'characters', 'styles'] as const

export type CatalogRecordType = (typeof CATALOG_RECORD_TYPES)[number]

/** Proposal from mvp-local.md §5. Recorded as a proposal in implementation notes. */
export const CATALOG_UPLOAD_MAX_BYTES = 10 * 1024 * 1024

export const CATALOG_IMAGE_TYPES = ['png', 'jpeg', 'webp'] as const

export type CatalogImageType = (typeof CATALOG_IMAGE_TYPES)[number]

export type CatalogImageRef = {
  key: string
  sha256: string
  role?: string
  url?: string
}

export type ProductLock = {
  images: CatalogImageRef[]
  sizeNote: string
  notes?: string
}

export type CharacterSlot = {
  images: CatalogImageRef[]
  description: string
}

export type CatalogRecord = {
  recordType: CatalogRecordType
  id: string
  createdBy: string
  archived: boolean
  revision: number
  updatedAt: string
  updatedBy: string
  name: string
  productType?: string
  packagedGood?: true
  lock?: ProductLock
  face?: CharacterSlot
  hair?: CharacterSlot
  wardrobe?: CharacterSlot
  description?: string
  referenceImages?: CatalogImageRef[]
  kind?: 'manual' | 'post'
}

export function isCatalogRecordType(value: unknown): value is CatalogRecordType {
  return value === 'products' || value === 'characters' || value === 'styles'
}

export function isSafeRecordId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value)
}

export function catalogImageExtension(type: CatalogImageType): string {
  return type === 'jpeg' ? 'jpeg' : type
}

export function detectCatalogImageType(bytes: Uint8Array): CatalogImageType | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'png'
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg'
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'webp'
  }
  return null
}

export function catalogObjectKey(
  recordType: CatalogRecordType,
  recordId: string,
  sha256: string,
  ext: string,
): string {
  return `catalog/${recordType}/${recordId}/${sha256}.${ext}`
}

export function catalogStudioUrl(key: string): string {
  return `studio://local/${key}`
}
