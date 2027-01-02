import { useEffect, useState } from 'react'
import type { CatalogImageRef, CatalogRecord, CatalogRecordType } from '../../shared/catalog'
import { t } from '../../shared/i18n'
import {
  catalogImageSrc,
  characterFormError,
  libraryTabLabel,
  presentUpdateResult,
  productFormError,
  styleFormError,
  visibleLibraryRecords,
} from '../../shared/library-view'
import type { RecordRevision } from '../../shared/operations'

type DraftImage = CatalogImageRef & { url?: string }

type ProductDraft = {
  name: string
  productType: string
  pack: DraftImage | null
  label: DraftImage | null
  references: DraftImage[]
  sizeNote: string
  notes: string
}

type CharacterDraft = {
  name: string
  faceImages: DraftImage[]
  faceDescription: string
  hairImages: DraftImage[]
  hairDescription: string
  wardrobeImages: DraftImage[]
  wardrobeDescription: string
}

type StyleDraft = {
  name: string
  description: string
  referenceImages: DraftImage[]
}

function emptyProduct(): ProductDraft {
  return {
    name: '',
    productType: '',
    pack: null,
    label: null,
    references: [],
    sizeNote: '',
    notes: '',
  }
}

function emptyCharacter(): CharacterDraft {
  return {
    name: '',
    faceImages: [],
    faceDescription: '',
    hairImages: [],
    hairDescription: '',
    wardrobeImages: [],
    wardrobeDescription: '',
  }
}

function emptyStyle(): StyleDraft {
  return { name: '', description: '', referenceImages: [] }
}

function productFromRecord(record: CatalogRecord): ProductDraft {
  const images = record.lock?.images ?? []
  return {
    name: record.name,
    productType: record.productType ?? '',
    pack: images.find((image) => image.role === 'pack') ?? null,
    label: images.find((image) => image.role === 'label') ?? null,
    references: images.filter((image) => image.role === 'reference'),
    sizeNote: record.lock?.sizeNote ?? '',
    notes: record.lock?.notes ?? '',
  }
}

function characterFromRecord(record: CatalogRecord): CharacterDraft {
  return {
    name: record.name,
    faceImages: record.face?.images ?? [],
    faceDescription: record.face?.description ?? '',
    hairImages: record.hair?.images ?? [],
    hairDescription: record.hair?.description ?? '',
    wardrobeImages: record.wardrobe?.images ?? [],
    wardrobeDescription: record.wardrobe?.description ?? '',
  }
}

function styleFromRecord(record: CatalogRecord): StyleDraft {
  return {
    name: record.name,
    description: record.description ?? '',
    referenceImages: record.referenceImages ?? [],
  }
}

function CatalogImage(props: { image: DraftImage; alt: string }) {
  const src = catalogImageSrc(props.image)
  if (!src) return null
  return <img className="catalog-image" src={src} alt={props.alt} />
}

function ImagePicker(props: {
  id: string
  label: string
  images: DraftImage[]
  pending: boolean
  onUpload: () => void
}) {
  return (
    <div className="image-picker">
      <p id={`${props.id}-label`}>{props.label}</p>
      <div className="image-row">
        {props.images.map((image) => (
          <CatalogImage key={image.key} image={image} alt={props.label} />
        ))}
      </div>
      <button
        type="button"
        aria-labelledby={`${props.id}-label`}
        onClick={props.onUpload}
        disabled={props.pending}
      >
        {t('library.upload')}
      </button>
    </div>
  )
}

export function Library(props: { onBack: () => void }) {
  const [recordType, setRecordType] = useState<CatalogRecordType>('products')
  const [records, setRecords] = useState<CatalogRecord[]>([])
  const [includeArchived, setIncludeArchived] = useState(false)
  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list')
  const [recordId, setRecordId] = useState('')
  const [current, setCurrent] = useState<CatalogRecord | null>(null)
  const [revisions, setRevisions] = useState<RecordRevision[]>([])
  const [product, setProduct] = useState<ProductDraft>(emptyProduct)
  const [character, setCharacter] = useState<CharacterDraft>(emptyCharacter)
  const [style, setStyle] = useState<StyleDraft>(emptyStyle)
  const [message, setMessage] = useState<string | undefined>()
  const [pending, setPending] = useState(false)

  async function refreshList(nextType = recordType, archived = includeArchived): Promise<void> {
    const result = await window.studio.records({
      recordType: nextType,
      includeArchived: archived,
    })
    if (!result.ok) {
      setMessage(result.message)
      setRecords([])
      return
    }
    setRecords(visibleLibraryRecords(result.records ?? [], archived))
  }

  async function loadRevisions(nextType: CatalogRecordType, id: string): Promise<void> {
    const result = await window.studio.revisions({ recordType: nextType, recordId: id })
    setRevisions(result.ok ? (result.revisions ?? []) : [])
  }

  useEffect(() => {
    void refreshList(recordType, includeArchived)
  }, [recordType, includeArchived])

  function openCreate(): void {
    setMode('create')
    setCurrent(null)
    setRecordId(crypto.randomUUID())
    setProduct(emptyProduct())
    setCharacter(emptyCharacter())
    setStyle(emptyStyle())
    setRevisions([])
    setMessage(undefined)
  }

  async function openEdit(record: CatalogRecord, nextMessage?: string): Promise<void> {
    setMode('edit')
    setCurrent(record)
    setRecordId(record.id)
    if (record.recordType === 'products') setProduct(productFromRecord(record))
    if (record.recordType === 'characters') setCharacter(characterFromRecord(record))
    if (record.recordType === 'styles') setStyle(styleFromRecord(record))
    setMessage(nextMessage)
    await loadRevisions(record.recordType, record.id)
  }

  async function uploadOne(): Promise<DraftImage | null> {
    const uploaded = await window.studio.createUpload({ recordType, recordId })
    if (!uploaded.key || !uploaded.sha256 || !uploaded.url) {
      setMessage(uploaded.message)
      return null
    }
    return { key: uploaded.key, sha256: uploaded.sha256, url: uploaded.url }
  }

  async function save(): Promise<void> {
    if (pending) return
    setPending(true)
    try {
      if (recordType === 'products') {
        const error = productFormError({
          name: product.name,
          productType: product.productType,
          pack: product.pack,
          label: product.label,
          sizeNote: product.sizeNote,
        })
        if (error) {
          setMessage(error)
          return
        }
        const lock = {
          images: [
            { key: product.pack!.key, sha256: product.pack!.sha256, role: 'pack' },
            { key: product.label!.key, sha256: product.label!.sha256, role: 'label' },
            ...product.references.map((image) => ({
              key: image.key,
              sha256: image.sha256,
              role: 'reference',
            })),
          ],
          sizeNote: product.sizeNote,
          ...(product.notes.trim() ? { notes: product.notes.trim() } : {}),
        }
        if (mode === 'create') {
          const created = await window.studio.createRecord({
            recordType: 'products',
            id: recordId,
            name: product.name,
            productType: product.productType,
            packagedGood: true,
            lock,
          })
          if (!created.ok || !created.record) {
            setMessage(created.message)
            return
          }
          await openEdit(created.record, t('library.created'))
          await refreshList()
          return
        }
        const updated = await window.studio.updateRecord({
          recordType: 'products',
          id: recordId,
          expectedRevision: current?.revision,
          name: product.name,
          productType: product.productType,
          packagedGood: true,
          lock,
        })
        await finishUpdate(updated)
        return
      }

      if (recordType === 'characters') {
        const error = characterFormError({
          name: character.name,
          faceImages: character.faceImages,
          hairImages: character.hairImages,
          wardrobeImages: character.wardrobeImages,
        })
        if (error) {
          setMessage(error)
          return
        }
        const payload = {
          recordType: 'characters' as const,
          id: recordId,
          name: character.name,
          face: {
            images: character.faceImages.map(({ key, sha256 }) => ({ key, sha256 })),
            description: character.faceDescription,
          },
          hair: {
            images: character.hairImages.map(({ key, sha256 }) => ({ key, sha256 })),
            description: character.hairDescription,
          },
          wardrobe: {
            images: character.wardrobeImages.map(({ key, sha256 }) => ({ key, sha256 })),
            description: character.wardrobeDescription,
          },
        }
        if (mode === 'create') {
          const created = await window.studio.createRecord(payload)
          if (!created.ok || !created.record) {
            setMessage(created.message)
            return
          }
          await openEdit(created.record, t('library.created'))
          await refreshList()
          return
        }
        const updated = await window.studio.updateRecord({
          ...payload,
          expectedRevision: current?.revision,
        })
        await finishUpdate(updated)
        return
      }

      const error = styleFormError({ name: style.name, description: style.description })
      if (error) {
        setMessage(error)
        return
      }
      const payload = {
        recordType: 'styles' as const,
        id: recordId,
        name: style.name,
        description: style.description,
        referenceImages: style.referenceImages.map(({ key, sha256 }) => ({ key, sha256 })),
        kind: 'manual' as const,
      }
      if (mode === 'create') {
        const created = await window.studio.createRecord(payload)
        if (!created.ok || !created.record) {
          setMessage(created.message)
          return
        }
        await openEdit(created.record, t('library.created'))
        await refreshList()
        return
      }
      const updated = await window.studio.updateRecord({
        ...payload,
        expectedRevision: current?.revision,
      })
      await finishUpdate(updated)
    } finally {
      setPending(false)
    }
  }

  async function finishUpdate(updated: Awaited<ReturnType<typeof window.studio.updateRecord>>) {
    const presented = presentUpdateResult(updated)
    const nextMessage = presented.conflict
      ? `${presented.message} ${t('library.conflictReload')}`
      : (presented.message ?? undefined)
    if (presented.conflict) {
      const listed = await window.studio.records({ recordType, includeArchived: true })
      const latest =
        presented.record ?? listed.records?.find((record) => record.id === recordId) ?? null
      if (latest) await openEdit(latest, nextMessage)
      else setMessage(nextMessage)
      await refreshList()
      return
    }
    if (presented.record) {
      await openEdit(presented.record, nextMessage)
      await refreshList()
      return
    }
    setMessage(nextMessage)
  }

  async function archive(): Promise<void> {
    if (pending || !current) return
    setPending(true)
    try {
      const updated = await window.studio.updateRecord({
        recordType,
        id: current.id,
        expectedRevision: current.revision,
        archived: true,
      })
      const presented = presentUpdateResult(updated)
      if (presented.conflict) {
        const nextMessage = `${presented.message} ${t('library.conflictReload')}`
        if (presented.record) await openEdit(presented.record, nextMessage)
        else setMessage(nextMessage)
        await refreshList()
        return
      }
      if (!updated.ok) {
        setMessage(updated.message)
        return
      }
      setMessage(t('library.archivedSaved'))
      setMode('list')
      setCurrent(null)
      await refreshList()
    } finally {
      setPending(false)
    }
  }

  const listed = visibleLibraryRecords(records, includeArchived)

  return (
    <section className="library">
      <h2>{t('library.title')}</h2>
      <div className="library-tabs" role="tablist" aria-label={t('library.title')}>
        {(['products', 'characters', 'styles'] as const).map((type) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={recordType === type}
            onClick={() => {
              setRecordType(type)
              setMode('list')
              setMessage(undefined)
            }}
          >
            {libraryTabLabel(type)}
          </button>
        ))}
      </div>

      {mode === 'list' ? (
        <>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(event) => setIncludeArchived(event.target.checked)}
            />
            {t('library.showArchived')}
          </label>
          <button type="button" onClick={openCreate}>
            {t('library.create')}
          </button>
          {listed.length === 0 ? <p>{t('library.empty')}</p> : null}
          <ul className="record-list">
            {listed.map((record) => (
              <li key={record.id}>
                <button type="button" onClick={() => void openEdit(record)}>
                  {record.name}
                  {record.archived ? ` · ${t('library.archived')}` : ''}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void save()
          }}
        >
          <label htmlFor="library-name">{t('library.nameLabel')}</label>
          <input
            id="library-name"
            value={
              recordType === 'products'
                ? product.name
                : recordType === 'characters'
                  ? character.name
                  : style.name
            }
            autoComplete="off"
            onChange={(event) => {
              const value = event.target.value
              if (recordType === 'products') setProduct({ ...product, name: value })
              else if (recordType === 'characters') setCharacter({ ...character, name: value })
              else setStyle({ ...style, name: value })
            }}
          />

          {recordType === 'products' ? (
            <>
              <label htmlFor="library-product-type">{t('library.productTypeLabel')}</label>
              <input
                id="library-product-type"
                value={product.productType}
                autoComplete="off"
                onChange={(event) => setProduct({ ...product, productType: event.target.value })}
              />
              <p>{t('library.productTypeHint')}</p>
              <ImagePicker
                id="library-pack"
                label={t('library.packLabel')}
                images={product.pack ? [product.pack] : []}
                pending={pending}
                onUpload={() => {
                  void uploadOne().then((image) => {
                    if (image) setProduct((currentDraft) => ({ ...currentDraft, pack: { ...image, role: 'pack' } }))
                  })
                }}
              />
              <ImagePicker
                id="library-label"
                label={t('library.labelLabel')}
                images={product.label ? [product.label] : []}
                pending={pending}
                onUpload={() => {
                  void uploadOne().then((image) => {
                    if (image) {
                      setProduct((currentDraft) => ({ ...currentDraft, label: { ...image, role: 'label' } }))
                    }
                  })
                }}
              />
              <ImagePicker
                id="library-reference"
                label={t('library.referenceLabel')}
                images={product.references}
                pending={pending}
                onUpload={() => {
                  void uploadOne().then((image) => {
                    if (image) {
                      setProduct((currentDraft) => ({
                        ...currentDraft,
                        references: [...currentDraft.references, { ...image, role: 'reference' }],
                      }))
                    }
                  })
                }}
              />
              <label htmlFor="library-size">{t('library.sizeLabel')}</label>
              <input
                id="library-size"
                value={product.sizeNote}
                autoComplete="off"
                onChange={(event) => setProduct({ ...product, sizeNote: event.target.value })}
              />
              <label htmlFor="library-notes">{t('library.notesLabel')}</label>
              <textarea
                id="library-notes"
                value={product.notes}
                onChange={(event) => setProduct({ ...product, notes: event.target.value })}
              />
            </>
          ) : null}

          {recordType === 'characters' ? (
            <>
              <ImagePicker
                id="library-face"
                label={t('library.faceLabel')}
                images={character.faceImages}
                pending={pending}
                onUpload={() => {
                  void uploadOne().then((image) => {
                    if (image) {
                      setCharacter((currentDraft) => ({
                        ...currentDraft,
                        faceImages: [...currentDraft.faceImages, image],
                      }))
                    }
                  })
                }}
              />
              <label htmlFor="library-face-description">{t('library.descriptionLabel')}</label>
              <textarea
                id="library-face-description"
                value={character.faceDescription}
                onChange={(event) =>
                  setCharacter({ ...character, faceDescription: event.target.value })
                }
              />
              <ImagePicker
                id="library-hair"
                label={t('library.hairLabel')}
                images={character.hairImages}
                pending={pending}
                onUpload={() => {
                  void uploadOne().then((image) => {
                    if (image) {
                      setCharacter((currentDraft) => ({
                        ...currentDraft,
                        hairImages: [...currentDraft.hairImages, image],
                      }))
                    }
                  })
                }}
              />
              <label htmlFor="library-hair-description">{t('library.descriptionLabel')}</label>
              <textarea
                id="library-hair-description"
                value={character.hairDescription}
                onChange={(event) =>
                  setCharacter({ ...character, hairDescription: event.target.value })
                }
              />
              <ImagePicker
                id="library-wardrobe"
                label={t('library.wardrobeLabel')}
                images={character.wardrobeImages}
                pending={pending}
                onUpload={() => {
                  void uploadOne().then((image) => {
                    if (image) {
                      setCharacter((currentDraft) => ({
                        ...currentDraft,
                        wardrobeImages: [...currentDraft.wardrobeImages, image],
                      }))
                    }
                  })
                }}
              />
              <label htmlFor="library-wardrobe-description">{t('library.descriptionLabel')}</label>
              <textarea
                id="library-wardrobe-description"
                value={character.wardrobeDescription}
                onChange={(event) =>
                  setCharacter({ ...character, wardrobeDescription: event.target.value })
                }
              />
            </>
          ) : null}

          {recordType === 'styles' ? (
            <>
              <label htmlFor="library-style-description">{t('library.descriptionLabel')}</label>
              <textarea
                id="library-style-description"
                value={style.description}
                onChange={(event) => setStyle({ ...style, description: event.target.value })}
              />
              <ImagePicker
                id="library-style-reference"
                label={t('library.referenceLabel')}
                images={style.referenceImages}
                pending={pending}
                onUpload={() => {
                  void uploadOne().then((image) => {
                    if (image) {
                      setStyle((currentDraft) => ({
                        ...currentDraft,
                        referenceImages: [...currentDraft.referenceImages, image],
                      }))
                    }
                  })
                }}
              />
            </>
          ) : null}

          {current ? (
            <p>
              {t('library.revisionLabel')}: {current.revision}
              {current.archived ? ` · ${t('library.archived')}` : ''}
            </p>
          ) : null}

          {revisions.length > 0 ? (
            <section>
              <h3>{t('library.revisionsTitle')}</h3>
              <ol className="revision-list">
                {revisions.map((revision) => (
                  <li key={revision.revision}>
                    {t('library.revisionLabel')} {revision.revision} · {t('library.savedAtLabel')}{' '}
                    {revision.savedAt}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {message ? (
            <p className="alert" role="alert">
              {message}
            </p>
          ) : null}

          <button type="submit" disabled={pending}>
            {t('library.save')}
          </button>
          {mode === 'edit' && current && !current.archived ? (
            <button type="button" onClick={() => void archive()} disabled={pending}>
              {t('library.archive')}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setMode('list')
              setMessage(undefined)
            }}
          >
            {t('library.cancel')}
          </button>
        </form>
      )}

      {mode === 'list' && message ? (
        <p className="alert" role="alert">
          {message}
        </p>
      ) : null}

      <button type="button" onClick={props.onBack}>
        {t('library.back')}
      </button>
    </section>
  )
}
