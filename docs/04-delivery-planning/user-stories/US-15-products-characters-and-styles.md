# US-15 — Products, characters, and styles

| | |
| --- | --- |
| ID | US-15 |
| Order | 17 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-2 |
| Work | WB-22 |
| Coding | Required |
| Depends on | US-08, US-11 |
| Blocks | US-16, US-29 |
| Gate | — |
| Traces | FR-02, FR-03, FR-04, FR-16, D-06, D-07, D-12, D-13, D-23, D-52, NG14, SD-42 |

## Story

As an operator, I want to store packaged-good products, characters, and styles with lock images and a revision, so a later brief can select them and an edit does not destroy the file a snapshot already points at.

## Done when

`createUpload` accepts png, jpeg, or webp, enforces the 10 MB limit (**proposal**), and writes `catalog/{recordType}/{recordId}/{sha256}.{ext}` without overwriting an existing hash. `createRecord` and `updateRecord` set `createdBy` from the profile, never from the renderer. A product is a packaged good, hair-care or otherwise (D-13, D-52, SD-42). A product save requires pack shot, label, and size. A product missing any of those does not save. A product that is not a packaged good is rejected (NG14). Product type is free text. Phase 1 does not cap the catalog below the ~30 planning count. Any named product–character pair is allowed (D-06). `updateRecord` requires `expectedRevision` and writes `recordRevisions` in the same transaction. Archive is supported. A conflict returns without writing. Tests: revision conflict, upload never overwrites, record is not saved when the upload fails, product save missing pack shot, label, or size is rejected, a non-hair-care packaged product can be saved.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-15).
Read products, characters, styles, and recordRevisions in mvp-local.md §4, and createUpload / createRecord / updateRecord in §5.

Implement catalog persistence in the main process. Images are content-addressed and immutable. 10 MB is the proposal; record it as a proposal in implementation notes. createdBy comes from the profile. updateRecord takes expectedRevision and inserts recordRevisions atomically. Free-text product type. A product is a packaged good, hair-care or otherwise: require pack shot, label, and size (D-13, D-52, SD-42). Reject a product that is not a packaged good. Do not cap the catalog below the ~30 planning count. No OTHER operator filter and no edit path for a record this profile did not create. Phase 1 has one profile per user-data folder.

Tests: stale revision, same-bytes upload does not replace the file, failed upload leaves no record row, product save missing pack, label, or size is rejected, a non-hair-care packaged product can be saved.
```

## Coding plan

1. Migrations for `products`, `characters`, `styles`, `recordRevisions`. Ordinary styles use `kind: manual`. Post styles from style research are US-49.
2. Implement upload then record save, in that order.
3. Add the conflict, immutability, and packaged-good lock tests.
4. Return app-protocol URLs, not filesystem paths.
