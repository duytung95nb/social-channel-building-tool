# US-22 — File the accepted folder and list output

| | |
| --- | --- |
| ID | US-22 |
| Order | 24 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-3 |
| Work | WB-35 |
| Coding | Required |
| Depends on | US-21, US-09 |
| Blocks | US-26, US-32, US-37, US-39 |
| Gate | — |
| Traces | FR-12, FR-13 storage, M8, M10, SD-14, D-02, D-32, D-51, AC-01, AC-04, AC-10, AC-13 |

## Story

As an operator, I want **Chấp nhận** to write the slides, `caption.md`, and `meta.json` into a folder I can open, so the accepted piece exists as files on this computer.

## Done when

`acceptJob` runs only from **Needs review**, rechecks output writability, and calls `file` through a `LocalFolderStore` behind an `OutputStore` interface. The folder is `output/carousels/yyyy/mm/yyyymmdd-<jobShort>-<ascii-slug>/` with `01.jpg`…, `caption.md`, `meta.json`, and `output.status`. A complete folder on retry marks `filed` and does not write a second copy. Write failure leaves the job **Accepted** with `output.status = failed` and **Thử lưu lại**. **Đầu ra** lists filed pieces, previews them, zips them, and opens the folder. `meta.json` includes the fields in `mvp-local.md` §4 that this milestone can know; pattern and lesson lists may be empty until US-30. `meta.json` product and character match `job.snapshot` (M8, D-51). Tests: `meta.json` matches the snapshot, file step is idempotent, unwritable folder shows **Thử lưu lại**. One real default-path carousel is recorded on a test machine when a paid run is authorized.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-22).
Read the file run, folder layout, meta.json field list, and acceptJob rules in mvp-local.md.

Implement OutputStore with LocalFolderStore. acceptJob rechecks writability, then writes slides, caption.md, and meta.json. Use the ASCII slug helper. Retry of a complete folder only sets output.status = filed. Failure: job stays Accepted, output.status = failed, button Thử lưu lại. Đầu ra lists filed jobs, previews via the app protocol, zips, and opens the folder. meta.json carries job id, format, creator, accept time, product, character, style, prompt template version, model ids, image-generation count, and empty pattern and lesson arrays until US-30. Compare meta.json to job.snapshot in a test.

Do not upload anywhere. Do not delete the folder when a later story deletes the job row.
```

## Coding plan

1. Implement the store interface and the local writer. Keep GitHub fields empty.
2. Recheck the probe immediately before copy.
3. Test idempotent filing and the failed-write state.
4. Build **Đầu ra**. On a packaged build, run one authorized carousel and archive the `meta.json` comparison for AC-04 and M10.
