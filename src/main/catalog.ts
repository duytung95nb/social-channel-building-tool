import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { app, dialog } from 'electron'
import {
  CATALOG_UPLOAD_MAX_BYTES,
  catalogImageExtension,
  catalogObjectKey,
  catalogStudioUrl,
  detectCatalogImageType,
  isCatalogRecordType,
  isSafeRecordId,
  type CatalogImageRef,
  type CatalogRecord,
  type CatalogRecordType,
  type CharacterSlot,
  type ProductLock,
} from '../shared/catalog'
import { t } from '../shared/i18n'
import type {
  CreateRecordParams,
  CreateRecordResult,
  CreateUploadParams,
  CreateUploadResult,
  RecordRevision,
  RecordsParams,
  RecordsResult,
  RevisionsParams,
  RevisionsResult,
  UpdateRecordParams,
  UpdateRecordResult,
} from '../shared/operations'
import { getDb } from './db'
import { logError } from './logger'
import { getProfile } from './profile'

export type CatalogUploadSource = {
  bytes: Buffer
}

type FilePicker = () => Promise<CatalogUploadSource | null>

let filePickerOverride: FilePicker | null = null

export function setCatalogFilePickerForTests(picker: FilePicker | null): void {
  filePickerOverride = picker
}

type ProductRow = {
  id: string
  createdBy: string
  name: string
  productType: string
  lock: string
  archived: number
  revision: number
  updatedAt: string
  updatedBy: string
}

type CharacterRow = {
  id: string
  createdBy: string
  name: string
  face: string
  hair: string
  wardrobe: string
  archived: number
  revision: number
  updatedAt: string
  updatedBy: string
}

type StyleRow = {
  id: string
  createdBy: string
  name: string
  description: string
  referenceImages: string
  archived: number
  revision: number
  kind: string
  post: string | null
  criteria: string | null
  promptSections: string | null
  topic: string | null
  updatedAt: string
  updatedBy: string
}

function failUpload(message: string, detail?: unknown): CreateUploadResult {
  logError({
    phase: 'catalog',
    component: 'createUpload',
    message,
    detail,
  })
  return { message }
}

function failCreate(message: string, detail?: unknown): CreateRecordResult {
  logError({
    phase: 'catalog',
    component: 'createRecord',
    message,
    detail,
  })
  return { ok: false, message }
}

function failUpdate(
  message: string,
  extra?: { conflict?: boolean; record?: CatalogRecord; detail?: unknown },
): UpdateRecordResult {
  logError({
    phase: 'catalog',
    component: 'updateRecord',
    message,
    detail: extra?.detail,
  })
  return {
    ok: false,
    message,
    ...(extra?.conflict ? { conflict: true } : {}),
    ...(extra?.record ? { record: extra.record } : {}),
  }
}

function failRecords(message: string, detail?: unknown): RecordsResult {
  logError({
    phase: 'catalog',
    component: 'records',
    message,
    detail,
  })
  return { ok: false, message }
}

function failRevisions(message: string, detail?: unknown): RevisionsResult {
  logError({
    phase: 'catalog',
    component: 'revisions',
    message,
    detail,
  })
  return { ok: false, message }
}

function sha256Hex(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex')
}

function catalogFilePath(key: string): string {
  return join(app.getPath('userData'), key)
}

function withImageUrl(image: CatalogImageRef): CatalogImageRef {
  return { ...image, url: catalogStudioUrl(image.key) }
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function readProduct(id: string): CatalogRecord | null {
  const row = getDb().prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined
  if (!row) return null
  const lock = parseJson<ProductLock>(row.lock, { images: [], sizeNote: '' })
  return {
    recordType: 'products',
    id: row.id,
    createdBy: row.createdBy,
    name: row.name,
    productType: row.productType,
    packagedGood: true,
    lock: {
      ...lock,
      images: lock.images.map(withImageUrl),
    },
    archived: row.archived === 1,
    revision: row.revision,
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  }
}

function readCharacter(id: string): CatalogRecord | null {
  const row = getDb().prepare('SELECT * FROM characters WHERE id = ?').get(id) as
    | CharacterRow
    | undefined
  if (!row) return null
  const slot = (raw: string): CharacterSlot => {
    const parsed = parseJson<CharacterSlot>(raw, { images: [], description: '' })
    return { description: parsed.description, images: parsed.images.map(withImageUrl) }
  }
  return {
    recordType: 'characters',
    id: row.id,
    createdBy: row.createdBy,
    name: row.name,
    face: slot(row.face),
    hair: slot(row.hair),
    wardrobe: slot(row.wardrobe),
    archived: row.archived === 1,
    revision: row.revision,
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  }
}

function readStyle(id: string): CatalogRecord | null {
  const row = getDb().prepare('SELECT * FROM styles WHERE id = ?').get(id) as StyleRow | undefined
  if (!row) return null
  const images = parseJson<CatalogImageRef[]>(row.referenceImages, [])
  return {
    recordType: 'styles',
    id: row.id,
    createdBy: row.createdBy,
    name: row.name,
    description: row.description,
    referenceImages: images.map(withImageUrl),
    archived: row.archived === 1,
    revision: row.revision,
    kind: row.kind === 'post' ? 'post' : 'manual',
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  }
}

export function readCatalogRecord(recordType: CatalogRecordType, id: string): CatalogRecord | null {
  if (recordType === 'products') return readProduct(id)
  if (recordType === 'characters') return readCharacter(id)
  return readStyle(id)
}

function existingOwner(recordType: CatalogRecordType, id: string): string | null {
  const record = readCatalogRecord(recordType, id)
  return record?.createdBy ?? null
}

function requireProfile(): { id: string } | { message: string } {
  const profile = getProfile()
  if (!profile) return { message: t('errors.catalog_profile_required') }
  return { id: profile.id }
}

async function pickUploadBytes(): Promise<CatalogUploadSource | null> {
  if (filePickerOverride) return filePickerOverride()
  const picked = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
  })
  if (picked.canceled || picked.filePaths.length === 0) return null
  const filePath = picked.filePaths[0]
  const stat = statSync(filePath)
  if (stat.size > CATALOG_UPLOAD_MAX_BYTES) {
    return { bytes: Buffer.alloc(CATALOG_UPLOAD_MAX_BYTES + 1) }
  }
  return { bytes: readFileSync(filePath) }
}

function writeImmutableCatalogFile(absolutePath: string, bytes: Buffer): void {
  mkdirSync(dirname(absolutePath), { recursive: true })
  try {
    writeFileSync(absolutePath, bytes, { flag: 'wx' })
  } catch (error) {
    const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined
    if (code === 'EEXIST' && existsSync(absolutePath)) return
    throw error
  }
}

function isImageRef(value: unknown): value is CatalogImageRef {
  if (!value || typeof value !== 'object') return false
  const image = value as CatalogImageRef
  return typeof image.key === 'string' && typeof image.sha256 === 'string'
}

function verifyStoredImage(
  recordType: CatalogRecordType,
  recordId: string,
  image: CatalogImageRef,
): string | null {
  const expectedPrefix = `catalog/${recordType}/${recordId}/`
  if (!image.key.startsWith(expectedPrefix) || image.key.includes('..')) {
    return t('errors.catalog_image_missing')
  }
  const absolutePath = catalogFilePath(image.key)
  if (!existsSync(absolutePath)) return t('errors.catalog_image_missing')
  const bytes = readFileSync(absolutePath)
  if (sha256Hex(bytes) !== image.sha256) return t('errors.catalog_image_missing')
  const detected = detectCatalogImageType(bytes)
  if (!detected) return t('errors.catalog_image_missing')
  const expectedKey = catalogObjectKey(
    recordType,
    recordId,
    image.sha256,
    catalogImageExtension(detected),
  )
  if (image.key !== expectedKey) return t('errors.catalog_image_missing')
  return null
}

function parseProductLock(value: unknown): ProductLock | { message: string } {
  if (!value || typeof value !== 'object') return { message: t('errors.catalog_product_lock') }
  const lock = value as ProductLock
  if (!Array.isArray(lock.images)) return { message: t('errors.catalog_product_lock') }
  const images = lock.images.filter(isImageRef)
  const hasPack = images.some((image) => image.role === 'pack')
  const hasLabel = images.some((image) => image.role === 'label')
  const sizeNote = typeof lock.sizeNote === 'string' ? lock.sizeNote.trim() : ''
  if (!hasPack || !hasLabel || !sizeNote) return { message: t('errors.catalog_product_lock') }
  for (const image of images) {
    if (image.role !== 'pack' && image.role !== 'label' && image.role !== 'reference') {
      return { message: t('errors.catalog_product_lock') }
    }
  }
  return {
    images: images.map(({ key, sha256, role }) => ({ key, sha256, role })),
    sizeNote,
    ...(typeof lock.notes === 'string' && lock.notes.trim() ? { notes: lock.notes.trim() } : {}),
  }
}

function parseCharacterSlot(value: unknown): CharacterSlot | { message: string } {
  if (!value || typeof value !== 'object') return { message: t('errors.catalog_character_lock') }
  const slot = value as CharacterSlot
  if (!Array.isArray(slot.images) || slot.images.length === 0) {
    return { message: t('errors.catalog_character_lock') }
  }
  const images = slot.images.filter(isImageRef)
  if (images.length === 0) return { message: t('errors.catalog_character_lock') }
  return {
    images: images.map(({ key, sha256 }) => ({ key, sha256 })),
    description: typeof slot.description === 'string' ? slot.description : '',
  }
}

function verifyImages(
  recordType: CatalogRecordType,
  recordId: string,
  images: CatalogImageRef[],
): string | null {
  for (const image of images) {
    const error = verifyStoredImage(recordType, recordId, image)
    if (error) return error
  }
  return null
}

function insertRevision(
  recordType: CatalogRecordType,
  recordId: string,
  revision: number,
  savedBy: string,
  savedAt: string,
  changes: unknown,
): void {
  getDb()
    .prepare(
      `INSERT INTO recordRevisions (recordType, recordId, revision, savedBy, savedAt, changes)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(recordType, recordId, revision, savedBy, savedAt, JSON.stringify(changes))
}

export async function createUpload(
  params: unknown,
  source?: CatalogUploadSource,
): Promise<CreateUploadResult> {
  const profile = requireProfile()
  if ('message' in profile) return failUpload(profile.message)

  const input = (params ?? {}) as CreateUploadParams
  if (!isCatalogRecordType(input.recordType) || !isSafeRecordId(input.recordId)) {
    return failUpload(t('errors.catalog_upload_invalid'))
  }

  const owner = existingOwner(input.recordType, input.recordId)
  if (owner && owner !== profile.id) {
    return failUpload(t('errors.catalog_not_owner'))
  }

  let picked: CatalogUploadSource | null
  try {
    picked = source ?? (await pickUploadBytes())
  } catch (error) {
    return failUpload(t('errors.catalog_upload_failed'), {
      reason: error instanceof Error ? error.message : String(error),
    })
  }
  if (!picked) return failUpload(t('errors.catalog_upload_cancelled'))

  const bytes = picked.bytes
  if (bytes.length === 0) {
    return failUpload(t('errors.catalog_upload_invalid'), { byteLength: 0 })
  }
  if (bytes.length > CATALOG_UPLOAD_MAX_BYTES) {
    return failUpload(t('errors.catalog_upload_too_large'), { byteLength: bytes.length })
  }
  const detected = detectCatalogImageType(bytes)
  if (!detected) return failUpload(t('errors.catalog_upload_type'))

  const sha256 = sha256Hex(bytes)
  const ext = catalogImageExtension(detected)
  const key = catalogObjectKey(input.recordType, input.recordId, sha256, ext)
  const absolutePath = catalogFilePath(key)

  try {
    writeImmutableCatalogFile(absolutePath, bytes)
  } catch (error) {
    return failUpload(t('errors.catalog_upload_failed'), {
      reason: error instanceof Error ? error.message : String(error),
    })
  }

  return {
    key,
    sha256,
    ext,
    url: catalogStudioUrl(key),
  }
}

export function createRecord(params: unknown): CreateRecordResult {
  const profile = requireProfile()
  if ('message' in profile) return failCreate(profile.message)

  const input = (params ?? {}) as CreateRecordParams
  if (!isCatalogRecordType(input.recordType)) {
    return failCreate(t('errors.catalog_record_invalid'))
  }
  if (input.id !== undefined && !isSafeRecordId(input.id)) {
    return failCreate(t('errors.catalog_record_invalid'))
  }
  const id = isSafeRecordId(input.id) ? input.id : randomUUID()
  if (readCatalogRecord(input.recordType, id)) {
    return failCreate(t('errors.catalog_record_exists'))
  }

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  if (!name) return failCreate(t('errors.catalog_name_required'))

  const now = new Date().toISOString()
  const createdBy = profile.id

  try {
    if (input.recordType === 'products') {
      if (input.packagedGood !== true) {
        return failCreate(t('errors.catalog_not_packaged'))
      }
      const productType = typeof input.productType === 'string' ? input.productType.trim() : ''
      if (!productType) return failCreate(t('errors.catalog_product_type_required'))
      const lock = parseProductLock(input.lock)
      if ('message' in lock) return failCreate(lock.message)
      const missing = verifyImages('products', id, lock.images)
      if (missing) return failCreate(missing)

      getDb().transaction(() => {
        getDb()
          .prepare(
            `INSERT INTO products (id, createdBy, name, productType, lock, archived, revision, updatedAt, updatedBy)
             VALUES (?, ?, ?, ?, ?, 0, 1, ?, ?)`,
          )
          .run(id, createdBy, name, productType, JSON.stringify(lock), now, createdBy)
        insertRevision('products', id, 1, createdBy, now, { created: true })
      })()
    } else if (input.recordType === 'characters') {
      const face = parseCharacterSlot(input.face)
      const hair = parseCharacterSlot(input.hair)
      const wardrobe = parseCharacterSlot(input.wardrobe)
      if ('message' in face) return failCreate(face.message)
      if ('message' in hair) return failCreate(hair.message)
      if ('message' in wardrobe) return failCreate(wardrobe.message)
      const missing =
        verifyImages('characters', id, face.images) ||
        verifyImages('characters', id, hair.images) ||
        verifyImages('characters', id, wardrobe.images)
      if (missing) return failCreate(missing)

      getDb().transaction(() => {
        getDb()
          .prepare(
            `INSERT INTO characters (id, createdBy, name, face, hair, wardrobe, archived, revision, updatedAt, updatedBy)
             VALUES (?, ?, ?, ?, ?, ?, 0, 1, ?, ?)`,
          )
          .run(
            id,
            createdBy,
            name,
            JSON.stringify(face),
            JSON.stringify(hair),
            JSON.stringify(wardrobe),
            now,
            createdBy,
          )
        insertRevision('characters', id, 1, createdBy, now, { created: true })
      })()
    } else {
      if (input.kind === 'post') return failCreate(t('errors.catalog_post_style_later'))
      const description = typeof input.description === 'string' ? input.description.trim() : ''
      if (!description) return failCreate(t('errors.catalog_style_description_required'))
      const referenceImages = Array.isArray(input.referenceImages)
        ? input.referenceImages.filter(isImageRef).map(({ key, sha256 }) => ({ key, sha256 }))
        : []
      const missing = verifyImages('styles', id, referenceImages)
      if (missing) return failCreate(missing)

      getDb().transaction(() => {
        getDb()
          .prepare(
            `INSERT INTO styles (
               id, createdBy, name, description, referenceImages, archived, revision, kind,
               post, criteria, promptSections, topic, updatedAt, updatedBy
             ) VALUES (?, ?, ?, ?, ?, 0, 1, 'manual', NULL, NULL, NULL, NULL, ?, ?)`,
          )
          .run(id, createdBy, name, description, JSON.stringify(referenceImages), now, createdBy)
        insertRevision('styles', id, 1, createdBy, now, { created: true })
      })()
    }
  } catch (error) {
    return failCreate(t('errors.catalog_save_failed'), {
      reason: error instanceof Error ? error.message : String(error),
    })
  }

  const record = readCatalogRecord(input.recordType, id)
  if (!record) return failCreate(t('errors.catalog_save_failed'))
  return { ok: true, record }
}

export function updateRecord(params: unknown): UpdateRecordResult {
  const profile = requireProfile()
  if ('message' in profile) return failUpdate(profile.message)

  const input = (params ?? {}) as UpdateRecordParams
  if (!isCatalogRecordType(input.recordType) || !isSafeRecordId(input.id)) {
    return failUpdate(t('errors.catalog_record_invalid'))
  }
  if (typeof input.expectedRevision !== 'number' || !Number.isInteger(input.expectedRevision)) {
    return failUpdate(t('errors.catalog_revision_required'))
  }

  const current = readCatalogRecord(input.recordType, input.id)
  if (!current) return failUpdate(t('errors.catalog_record_missing'))
  if (current.createdBy !== profile.id) return failUpdate(t('errors.catalog_not_owner'))
  if (current.revision !== input.expectedRevision) {
    return failUpdate(t('errors.catalog_revision_conflict'), { conflict: true, record: current })
  }

  const name = typeof input.name === 'string' ? input.name.trim() : current.name
  if (!name) return failUpdate(t('errors.catalog_name_required'))
  const archived = typeof input.archived === 'boolean' ? input.archived : current.archived
  const now = new Date().toISOString()
  const nextRevision = current.revision + 1

  try {
    if (input.recordType === 'products') {
      if (input.packagedGood === false) return failUpdate(t('errors.catalog_not_packaged'))
      const productType =
        typeof input.productType === 'string' ? input.productType.trim() : (current.productType ?? '')
      if (!productType) return failUpdate(t('errors.catalog_product_type_required'))
      const lock = parseProductLock(input.lock ?? current.lock)
      if ('message' in lock) return failUpdate(lock.message)
      const missing = verifyImages('products', input.id, lock.images)
      if (missing) return failUpdate(missing)

      const written = getDb().transaction(() => {
        const result = getDb()
          .prepare(
            `UPDATE products
             SET name = ?, productType = ?, lock = ?, archived = ?, revision = ?, updatedAt = ?, updatedBy = ?
             WHERE id = ? AND revision = ? AND createdBy = ?`,
          )
          .run(
            name,
            productType,
            JSON.stringify(lock),
            archived ? 1 : 0,
            nextRevision,
            now,
            profile.id,
            input.id,
            input.expectedRevision,
            profile.id,
          )
        if (result.changes !== 1) return false
        insertRevision('products', input.id, nextRevision, profile.id, now, {
          name,
          productType,
          lock,
          archived,
        })
        return true
      })()
      if (!written) {
        const latest = readCatalogRecord('products', input.id)
        return failUpdate(t('errors.catalog_revision_conflict'), {
          conflict: true,
          record: latest ?? current,
        })
      }
    } else if (input.recordType === 'characters') {
      const face = parseCharacterSlot(input.face ?? current.face)
      const hair = parseCharacterSlot(input.hair ?? current.hair)
      const wardrobe = parseCharacterSlot(input.wardrobe ?? current.wardrobe)
      if ('message' in face) return failUpdate(face.message)
      if ('message' in hair) return failUpdate(hair.message)
      if ('message' in wardrobe) return failUpdate(wardrobe.message)
      const missing =
        verifyImages('characters', input.id, face.images) ||
        verifyImages('characters', input.id, hair.images) ||
        verifyImages('characters', input.id, wardrobe.images)
      if (missing) return failUpdate(missing)

      const written = getDb().transaction(() => {
        const result = getDb()
          .prepare(
            `UPDATE characters
             SET name = ?, face = ?, hair = ?, wardrobe = ?, archived = ?, revision = ?, updatedAt = ?, updatedBy = ?
             WHERE id = ? AND revision = ? AND createdBy = ?`,
          )
          .run(
            name,
            JSON.stringify(face),
            JSON.stringify(hair),
            JSON.stringify(wardrobe),
            archived ? 1 : 0,
            nextRevision,
            now,
            profile.id,
            input.id,
            input.expectedRevision,
            profile.id,
          )
        if (result.changes !== 1) return false
        insertRevision('characters', input.id, nextRevision, profile.id, now, {
          name,
          face,
          hair,
          wardrobe,
          archived,
        })
        return true
      })()
      if (!written) {
        const latest = readCatalogRecord('characters', input.id)
        return failUpdate(t('errors.catalog_revision_conflict'), {
          conflict: true,
          record: latest ?? current,
        })
      }
    } else {
      if (current.kind === 'post' || input.kind === 'post') {
        return failUpdate(t('errors.catalog_post_style_later'))
      }
      const description =
        typeof input.description === 'string' ? input.description.trim() : (current.description ?? '')
      if (!description) return failUpdate(t('errors.catalog_style_description_required'))
      const referenceImages = Array.isArray(input.referenceImages)
        ? input.referenceImages.filter(isImageRef).map(({ key, sha256 }) => ({ key, sha256 }))
        : (current.referenceImages ?? []).map(({ key, sha256 }) => ({ key, sha256 }))
      const missing = verifyImages('styles', input.id, referenceImages)
      if (missing) return failUpdate(missing)

      const written = getDb().transaction(() => {
        const result = getDb()
          .prepare(
            `UPDATE styles
             SET name = ?, description = ?, referenceImages = ?, archived = ?, revision = ?, updatedAt = ?, updatedBy = ?
             WHERE id = ? AND revision = ? AND createdBy = ?`,
          )
          .run(
            name,
            description,
            JSON.stringify(referenceImages),
            archived ? 1 : 0,
            nextRevision,
            now,
            profile.id,
            input.id,
            input.expectedRevision,
            profile.id,
          )
        if (result.changes !== 1) return false
        insertRevision('styles', input.id, nextRevision, profile.id, now, {
          name,
          description,
          referenceImages,
          archived,
        })
        return true
      })()
      if (!written) {
        const latest = readCatalogRecord('styles', input.id)
        return failUpdate(t('errors.catalog_revision_conflict'), {
          conflict: true,
          record: latest ?? current,
        })
      }
    }
  } catch (error) {
    return failUpdate(t('errors.catalog_save_failed'), {
      detail: { reason: error instanceof Error ? error.message : String(error) },
    })
  }

  const record = readCatalogRecord(input.recordType, input.id)
  if (!record) return failUpdate(t('errors.catalog_save_failed'))
  return { ok: true, record }
}

export async function createUploadFromArgs(args: unknown[]): Promise<CreateUploadResult> {
  return createUpload(args[0] as CreateUploadParams | undefined)
}

export function createRecordFromArgs(args: unknown[]): CreateRecordResult {
  return createRecord(args[0] as CreateRecordParams | undefined)
}

export function updateRecordFromArgs(args: unknown[]): UpdateRecordResult {
  return updateRecord(args[0] as UpdateRecordParams | undefined)
}

function listRecordIds(recordType: CatalogRecordType, createdBy: string): string[] {
  const table = recordType === 'products' ? 'products' : recordType === 'characters' ? 'characters' : 'styles'
  const rows = getDb()
    .prepare(`SELECT id FROM ${table} WHERE createdBy = ? ORDER BY name COLLATE NOCASE`)
    .all(createdBy) as { id: string }[]
  return rows.map((row) => row.id)
}

export function listRecords(params: unknown): RecordsResult {
  const profile = requireProfile()
  if ('message' in profile) return failRecords(profile.message)

  const input = (params ?? {}) as RecordsParams
  if (!isCatalogRecordType(input.recordType)) {
    return failRecords(t('errors.catalog_record_invalid'))
  }

  const includeArchived = input.includeArchived === true
  const records = listRecordIds(input.recordType, profile.id)
    .map((id) => readCatalogRecord(input.recordType, id))
    .filter((record): record is CatalogRecord => record !== null)
    .filter((record) => includeArchived || !record.archived)
    .filter((record) => input.recordType !== 'styles' || record.kind !== 'post')

  return { ok: true, records }
}

type RevisionRow = {
  recordType: string
  recordId: string
  revision: number
  savedBy: string
  savedAt: string
  changes: string
}

export function listRevisions(params: unknown): RevisionsResult {
  const profile = requireProfile()
  if ('message' in profile) return failRevisions(profile.message)

  const input = (params ?? {}) as RevisionsParams
  if (!isCatalogRecordType(input.recordType) || !isSafeRecordId(input.recordId)) {
    return failRevisions(t('errors.catalog_record_invalid'))
  }

  const current = readCatalogRecord(input.recordType, input.recordId)
  if (!current) return failRevisions(t('errors.catalog_record_missing'))
  if (current.createdBy !== profile.id) return failRevisions(t('errors.catalog_not_owner'))

  const rows = getDb()
    .prepare(
      `SELECT recordType, recordId, revision, savedBy, savedAt, changes
       FROM recordRevisions
       WHERE recordType = ? AND recordId = ?
       ORDER BY revision`,
    )
    .all(input.recordType, input.recordId) as RevisionRow[]

  const revisions: RecordRevision[] = rows.map((row) => ({
    recordType: input.recordType,
    recordId: row.recordId,
    revision: row.revision,
    savedBy: row.savedBy,
    savedAt: row.savedAt,
    changes: parseJson(row.changes, {}),
  }))

  return { ok: true, revisions }
}

export function listRecordsFromArgs(args: unknown[]): RecordsResult {
  return listRecords(args[0] as RecordsParams | undefined)
}

export function listRevisionsFromArgs(args: unknown[]): RevisionsResult {
  return listRevisions(args[0] as RevisionsParams | undefined)
}
