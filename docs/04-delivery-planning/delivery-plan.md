# Delivery plan — Phase 1 Electron desktop MVP

**Wording alignment (2026-12-30):** Language follows the product-definition wording review. Role name **operator** stays. Finished-asset folder, creative brief, brand catalog, visual style, and creative review are the marketing terms used here.

Sources: [`mvp-local.md`](../03-solution-design/mvp-local.md) (design), [`product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP requirements, AC-01–AC-14, AC-25, AC-27–AC-32, D-28–D-55). Carousel remake is in the MVP (D-36, SD-30, MS-8). Video remake stays Next. Lessons are selected by default and sent to the matching generation step (D-37, SD-31). The operator can add, update, and remove lessons they created (D-47, SD-37). Visual-style research from downloaded posts the operator attaches is in the MVP (D-43, D-45, SD-35, Q-21). Each attached post stores its own style prompt. The operator can add, remove, and update the criteria (D-46, SD-36). Writing a style prompt from an input carousel fills the remake topic (D-48, SD-38). Approval mode is the default run (D-49, SD-39). Default criteria use the D-50 explanations (SD-40). The featured product and character appear on the slides the story assigns them to (D-51, SD-41). Catalog products are packaged goods (D-52, SD-42). A remake brief records no rights confirmation, and the operator can provide source media from another channel (D-53, D-54, SD-43). One style-research run has no maximum post count (D-55, SD-44). Q-11, Q-19, Q-20, and Q-25 are closed as product questions. MS-0 includes the throwaway style-research spike (US-51, US-52). MS-9 builds the app path. Done stories US-47, US-53, and US-54 keep their historical wording.

Status: **Draft** (2026-12-30). US-01, US-02, US-03, US-04, US-05, US-07, US-08, US-09, US-10, US-11, US-12, US-42, US-47, US-53, and US-54 are Done in the [story backlog](user-stories/README.md). US-06, US-14, US-15, US-18, US-20, US-33, and US-51 are Ready. US-13 is Blocked on OD-15. US-48 is Not started. US-51 is Ready against the D-45 downloaded-post path and must not run the old channel-pack path. US-04 live-batch wall clock is in [iteration-report.md](../08-measurement-iteration/iteration-report.md). Default-model VAL-03 and VAL-04 artifacts for US-06 are in tracked `spikes/ms0/sample-execution/output/`. QE round 3 passed US-12 (verdict PASS, 14 criteria passed, 2 unverifiable, 0 defects). QE round 1 passed US-05 (verdict PASS, 17 criteria passed, 2 unverifiable, 0 defects). CI run 50484336643 created draft release `v0.0.0` with the three unsigned installers and source. The [MS-1 validation report](../06-validation/validation-report.md) still predates that pass. No engineer is assigned. The [stage exit](#stage-exit) is not met.

Scope: Phase 1 only — the local carousel studio in `mvp-local.md`. The hosted enhancement in [`solution-design.md`](../03-solution-design/solution-design.md) is not a milestone in this plan.

Labels:

- **Fact**: stated in an earlier-stage document or observed in this repository.
- **Assumption**: a planning number or reading that has not been measured. All effort figures are assumptions.
- **Proposal**: a recommended default awaiting the decision owner.
- **DP-xx**: a decision point this plan needs from a named owner. Design questions stay as OD-xx in `mvp-local.md`.

## 1. Delivery strategy

1. **Spend money on evidence before building breadth.** The largest product risk is whether the default image model holds pack and face consistency with Vietnamese on-slide text (TR-1, VAL-04). MS-0 runs that check and the script-JSON check (VAL-03) from a throwaway developer harness. If the output is not acceptable, the model or quality defaults change before any review UI exists. MS-0 also spikes style research from fixture attached posts (VAL-17 harness) before MS-9 builds that UI (TR-12). New MS-0 spike calls use a low-cost model: `claude-haiku-5-5` for language, and `gpt-image-2.6-sunburst` at `quality: low` only if an image plumbing check is required. VAL-04 operator judgement still uses the US-04 default-model contact sheets.
   - **The harness code is not reused in the app** (product owner, 2026-12-15). It exists only to answer VAL-03 and VAL-04 quickly. What carries forward is the evidence, prompt template v1, the model and quality defaults, and the fixtures. MS-3 writes the script and render steps again inside the Electron main process. Because MS-0 evidence covers the models and template rather than app code, MS-3 reruns a VAL-03 subset through the app pipeline, and MS-7 reruns VAL-04 on the release build.
2. **Ship an installer from the first build.** Unsigned launch on macOS and Windows (SD-25), `safeStorage` behaviour, and native SQLite packaging are platform risks that are cheap to find early and expensive late. From MS-1 onward, every milestone demo runs from a CI-built installer on both systems, not from dev mode.
   - **Deviation from the order suggested in `mvp-local.md`** (its stage-exit note lists unsigned release updates last). This plan keeps the updater UX in MS-6 but moves installer builds and release publishing to MS-1.
3. **Thin vertical slices.** MS-3 is the first slice with user value: one carousel from brief to filed folder on the default path. Later milestones add review actions, resilience, and the personal library to that working path.
4. **Fake providers by default.** Automated tests use recorded Anthropic and OpenAI responses with injected 429, 5xx, 401, timeouts and kill points. Style-research tests use fixture attached posts. Real paid calls happen only in the named spikes (VAL-03, VAL-04, VAL-06, VAL-16, VAL-17) and the acceptance runs. New MS-0 spike calls use the low-cost models named in strategy item 1.
5. **Open design decisions are gates, not tasks.** Each OD-xx from `mvp-local.md` §10 is listed against the milestone it blocks (section 4). Implementation does not choose an answer silently; the answer is recorded as an SD entry in `mvp-local.md` first.

### First releasable increment (R1)

**R1 = desktop release `v1.0.0`**, published as unsigned macOS and Windows installers on a GitHub Release with the source for that version. R1 contains MS-1 through MS-6, MS-8, and MS-9, and ships only after the MS-7 sign-off:

- The local portions of AC-01–AC-14, AC-25, AC-27, AC-28, AC-29, AC-30, AC-31, and AC-32 pass on isolated profiles on both systems (D-30, D-36, D-37, D-43, D-45, D-46, D-47, D-48, D-49, D-50, D-51, D-52, D-53, D-54, D-55).
- VAL-03, VAL-04, VAL-06, VAL-10, VAL-11, VAL-12, VAL-13, VAL-14, VAL-15, VAL-16, and VAL-17 have recorded evidence in `validation-report.md`.
- OD-14–OD-23, OD-28, and OD-29 are resolved in `mvp-local.md`. OD-30 is resolved as SD-35.

R1 includes the updater, so `v1.0.0` can take `v1.0.1` without moving the user-data folder (DG-9). Builds before R1 are numbered `0.x` (internal) and `1.0.0-rc.N` (release candidates). They are not releases and carry no update guarantee.

## 2. Milestones and demonstrable outcomes

Effort is in ideal engineer-days for one full-time engineer experienced with Electron, React and TypeScript. **Basis:** relative sizing of the work items in section 3 against the design scope only; there is no team velocity or prior build to calibrate against. **These are not commitments.** Re-estimate after MS-1, when packaging and CI time are known.

| ID   | Milestone                             | Demonstrable outcome                                                                                                                                                                                          | Gate to close                                                                                                                         | Effort (assumption) |
| ---- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| MS-0 | Decide and spike                      | A throwaway headless harness turns 20 fixture briefs into script JSON and turns briefs for 3 real packaged products × 3 real characters into 1080×1920 JPEG contact sheets with the default models. A second throwaway harness attaches fixture downloaded posts, including a four-post run, and writes one style prompt per attached post with `claude-haiku-5-5`, using the D-50 default explanations. | OD-14, OD-15, OD-16 resolved; OD-17 has starting values and a measurement plan. VAL-03 passes. Trân and Trúc accept VAL-04 or new defaults are recorded (DP-03). The style-research spike records a VAL-17 harness result. That research result gates MS-9, not MS-3. | 4–8                 |
| MS-1 | Packaged walking skeleton             | Install the CI-built `.dmg` and `.exe`, pass the unsigned-launch prompts, enter a display name, see the output-folder check pass or fail, and read the version and source link in **Cài đặt**.              | Both installers open on test machines. No TCP listener. Output-folder failure shows the D-32 message.                                 | 5–8                 |
| MS-2 | Keys, model settings, catalog         | A fresh install blocks **Brief mới** until both keys are entered. The operator stores packaged-good products with pack shot, label, and size, plus characters and several styles, and sees revisions. A product save missing pack, label, or size is rejected.                                          | VAL-11 passes on the packaged app. Local AC-14 passes.                                                                                | 5–7                 |
| MS-3 | First carousel end to end             | Brief with an inline new style → **Generating script** → **Awaiting script approval** in the default approval mode → **Generating slides** → contact sheet → **Chấp nhận** → finished-asset folder with slides, `caption.md` and `meta.json`, listed in **Đầu ra**. Automatic mode continues from the script to the slides with no approval stop. On the contact sheet, the featured product and character appear on the slides the story places them on (D-51).                     | Local AC-01, AC-02, AC-04, AC-10 and AC-13 pass on one machine. M7, M8 and M10 hold for every accepted test job.                             | 11–17               |
| MS-4 | Review loop, failure and resilience   | Default approval wait, script send-back, automatic-mode continuation, slide regenerate, drop with reasons, failed components with `Thử lại x/3`, resume after kill, sleep and wake, and eight jobs in flight.                                       | Local AC-03, AC-06, AC-07, and AC-32 script-mode half pass. VAL-06, VAL-10, VAL-14 pass; VAL-15 retry and logging parts pass.                                    | 10–15               |
| MS-5 | Patterns and lessons                  | Add, update, remove, and pin patterns and lessons with a required step, see the default-selected "sẽ được dùng" set on the brief, compose a lesson from stored regeneration commands, send prompt-step lessons to Claude and output-step lessons to OpenAI, and read the loaded context in `meta.json`. | Local AC-09, AC-11, AC-12, AC-27, and AC-30 pass. VAL-15 compose part passes. Preview, snapshot, prompt-step call and output-step call agree under OD-18's overflow cases. | 5–8                 |
| MS-6 | Updates and release hardening         | `1.0.0-rc.1` with a saved key and a finished slide updates to `rc.2` on both systems, following the Vietnamese guides, with the key decryptable and no slide bought twice.                                  | VAL-12 and VAL-13 pass. OD-21, OD-22 and OD-23 resolved and implemented. The public feed (SD-27) is the one the app checks.           | 6–10                |
| MS-8 | Carousel remake                       | Attach a three-slide source, including slides saved from another social channel, remake it with one product and one character, review the contact sheet, and file a new piece whose `meta.json` has `remake: true` and no source files. The remake brief has no rights-confirmation step. After a style prompt is written from that carousel, the remake topic is already filled.                         | VAL-16 recorded and OD-29 closed. AC-25 and AC-31 pass on one machine. AC-31 also needs MS-9 style-prompt write.                                                                        | 6–10                |
| MS-9 | Style research                        | Attach downloaded clips and carousels, including a four-post run, add/remove/update criteria, store one style prompt for each attached post using the D-50 default explanations until the operator changes them, keep those posts until the operator regenerates that post’s style prompt, fill a remake topic when the post is a carousel, and select one stored post prompt onto a brief. Approval mode waits at criteria and at the style prompt. | VAL-17 recorded. AC-28, AC-29, AC-31, and AC-32 style-research half pass on one machine. OD-30 is already resolved as SD-35. SD-35 records the attach-downloaded-posts path. SD-40 and SD-44 record D-50 and D-55.                                                                        | 8–14                |
| MS-7 | Release candidate and desktop sign-off | Operators run the acceptance checklist on their own computers with the release candidate.                                                                                                                    | R1 criteria in section 1 are met and DP-07 says ship.                                                                                 | 5–10 (includes fix time) |

Total: about 65–108 ideal engineer-days, roughly 13–22 calendar weeks for one engineer before contingency, operator availability and provider-quota waits (assumption). The MS-8 band is an assumption added with D-36. The MS-9 band is an assumption added with D-38. The MS-0 band rose by 1–2 days for the style-research spike (assumption, 2026-12-29). None of these figures is a commitment.

## 3. Work breakdown mapped to requirements

Implementable stories for this breakdown are one file each under [`user-stories/`](user-stories/README.md). The index has the priority order, status counts, and the dependency graph with status on each node. Coding prompts and coding plans stay in the story files. Stories trace to the work items below and add no scope. Where a story and this plan disagree, this plan and [`mvp-local.md`](../03-solution-design/mvp-local.md) win until both are updated together.

**Assumption (2026-12-16):** that backlog is for one engineer, because DP-05 is unresolved. MS-5 stories stay after MS-4. A second engineer may start the MS-5 stories once MS-3 is done.

### MS-0 — Decide and spike

| ID    | Work                                                                                                                                                                                                                         | Traces to                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| WB-01 | Studio account owner creates the dedicated Anthropic and OpenAI project keys, sets spend limits in both consoles, and confirms with each provider that one shared key used from two computers is permitted (the account half of OD-15). | FR-46, D-29, SD-26, R2                  |
| WB-02 | Create a GitHub remote for this repository, which stores the app code and publishes releases (DP-01, resolved). Put the throwaway harness in its own folder (proposal: `spikes/ms0/`) that the app build never imports or packages. | SD-10, SD-17                            |
| WB-03 | Write prompt template v1 `prompts/carousel/script.vi.md` as a structured version of the SOP carousel instruction; operators confirm it carries the same duties. Store model IDs as a versioned config file.                  | NFR-04, NG10, D-21, DG-7                |
| WB-04 | Build the script call (structured JSON, 2–20 slide guard, repair call) and the render call (`/v1/images/edits`, ≤16 references, `1152x2048` request, downscale to `1080x1920` JPEG).                                         | FR-07, SD-21, SD-22, SD-23              |
| WB-05 | Operators supply lock images for 3 products and 3 characters, and 20 fixture briefs including at least one non-hair-care product and the SOP hair-topic wording. Lock images stay in an ignored folder and are never committed, because this repository is public (SD-27, resolving OD-28). API keys are passed as environment variables, never in a committed file. | AC-10, VAL-03, VAL-04, NG13             |
| WB-06 | Run VAL-03 and VAL-04; record results in `validation-report.md`. Record OD-14, OD-15, OD-16 and OD-17 answers as SD entries in `mvp-local.md`. Operator review uses the tracked US-04 sample-execution contact sheets. Do not rerun the `quality: high` image batch. | VAL-03, VAL-04, OD-14–OD-17             |
| WB-07 | Throwaway style-research harness: attach fixture downloaded clips and carousels, and write one style prompt per attached post. Three attached posts write 3 prompts. Four attached posts write 4 prompts. Default criteria follow the D-50 explanations. A URL alone attaches nothing. The prompt call uses `claude-haiku-5-5`. Do not scrape, fetch a URL, or invent a vendor. | D-43, D-45, D-50, D-55, FR-54, FR-57, FR-58, VAL-17, SD-35, SD-40, SD-44 |
| WB-08 | Record the US-51 harness result in `validation-report.md`, including one prompt write per attached fixture post, D-50 default explanations, and a four-post run. App VAL-17, including brief selection, stays MS-9. OD-30 is already resolved as SD-35.                                              | VAL-17, SD-35, SD-40, SD-44                    |

### MS-1 — Packaged walking skeleton

| ID    | Work                                                                                                                                                                                                                       | Traces to                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| WB-10 | Electron main, preload and Vite + React + TypeScript renderer. `contextIsolation` on, `nodeIntegration` off, no remote content, preload exposes a typed list of operations only. **Freeze the app identifier and product name now**, because Electron derives the user-data path from them and a later rename would orphan operators' data. | SD-13, DG-9                   |
| WB-11 | SQLite in the user-data folder with versioned migrations from the first schema, packaged as a native module for each target system and CPU architecture (DP-02).                                                           | SD-10, OD-23                  |
| WB-12 | First launch: display name (`profile`, `me`), create `output/`, write-and-remove probe, **Kiểm tra lại**.                                                                                                                  | SD-16, D-32, AC-04            |
| WB-13 | Logging baseline: `errorLogs` table, rotated JSONL under `logs/`, key and image-byte sanitizer, forwarding of renderer errors.                                                                                              | SD-19                         |
| WB-14 | Vietnamese string resource file, UTF-8 throughout, ASCII slug helper for output paths. App protocol that serves only files inside the user-data folder.                                                                    | NFR-01, §5 local API          |
| WB-15 | CI builds unsigned installers for macOS Apple silicon (arm64), Windows x64, and Windows ARM64, and attaches them, with the source, to a draft GitHub Release of the public repository (SD-27). **Cài đặt** shows the version and source link. | SD-17, SD-25, SD-27, DG-9     |

### MS-2 — Keys, model settings, catalog

| ID    | Work                                                                                                                                                                                                                                         | Traces to                                  |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| WB-20 | `setCredential`, `credential`, `deleteCredential`: key entry path decided in OD-15, verification call, `safeStorage` encryption into owner-only `credentials.enc`, `last4` and fingerprint in SQLite, no plaintext fallback. Missing-key banner disables **Brief mới**. | FR-46, SD-12, SD-26, AC-13, NG13           |
| WB-21 | `updateModelSettings` per step (`script`, `rewritePrompts`, `image`, `imageQuality`) with SD-21 defaults.                                                                                                                                    | SD-21, DG-7                                |
| WB-22 | Products, characters and styles: `createUpload` (content-addressed, 10 MB proposal), `createRecord`, `updateRecord` with `expectedRevision`, `recordRevisions` in the same transaction, archive, free-text product type. A product is a packaged good; save requires pack shot, label, and size.                     | FR-02, FR-03, FR-04, FR-16, D-07, D-12, D-23, D-52, SD-42 |
| WB-23 | **Thư viện** screens for packaged-good products, characters and styles. A product form requires pack shot, label, and size.                                                                                                                                                                                    | JTBD-2, FR-02, D-52, AC-14                                     |

### MS-3 — First carousel end to end

| ID    | Work                                                                                                                                                                                                                                      | Traces to                                    |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| WB-30 | **Brief mới** with inline style creation. `submitJob` with `idempotencyKey`. `resolveBriefContext` for packaged product, character and style, with empty patterns and lessons allowed. Snapshot written with the job, including `models` and `promptTemplateVersion`. | FR-05, FR-06, FR-45, D-04, D-31, D-51, D-52, NFR-03      |
| WB-31 | Job state machine with conditional updates on `(id, ownerId, version)`. **Hàng đợi** queue and `job-progress` events.                                                                                                                    | D-27, FR-11, §4                              |
| WB-32 | `generate` run on the default approval path, written in the main process (not ported from the MS-0 harness): script step with JSON validation and repair, wait in **Awaiting script approval**, then after **Duyệt** the render step with references and the `1080x1920` downscale, each slide checkpointed to disk and SQLite before the next paid call; per-job render cap. Uses prompt template v1 and the defaults confirmed in MS-0. Automatic mode continues from the script to the slides. The script names which slides the story assigns the featured product and character to; those slides receive the matching lock images (D-51). | FR-06, FR-07, FR-08, FR-63, D-49, D-51, SD-11, SD-21–SD-23, SD-39, SD-41, DG-6 |
| WB-33 | `usageEvents` row for every Anthropic and OpenAI call with `ownerId` and key fingerprint.                                                                                                                                                 | M16, FR-46                                   |
| WB-34 | Contact sheet with keyboard selection, visible focus, slide text as alt text, WCAG AA contrast. **Chấp nhận** and **Bỏ** with the fixed reason list. The operator can compare slides the story places the featured product and character on with the snapshot pair.                                                                                     | FR-06, FR-09, FR-14, FR-17, NG5, D-51, AC-02                     |
| WB-35 | `file` run through a `LocalFolderStore` behind an `OutputStore` interface: slides, `caption.md`, `meta.json`, `output.status`, writability recheck before accept, **Thử lưu lại**. **Đầu ra** list, preview, zip, open folder.             | FR-12, FR-13 storage, M10, SD-14, D-02, D-32 |

### MS-4 — Review loop, failure and resilience

| ID    | Work                                                                                                                                                                                                                         | Traces to                          |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| WB-40 | Default approval mode: **Awaiting script approval**, `approveScript`, `sendBackScript` with reason, `script` run. The operator may switch that run to automatic mode, which continues from the script to the slides.                                                                                                           | FR-08, FR-63, D-27, D-49, SD-39                  |
| WB-41 | `regenerateJob`: rewrite prompts and render only marked slides with the job snapshot; `regenerationCommands` row in the same transaction. A marked slide the story still assigns the pair to receives the matching lock images.                                                                                   | FR-06, FR-10, FR-14, SD-18, D-51                |
| WB-42 | Retry policy: error classification (429/5xx/timeout retryable; 401/403, policy refusal non-retryable), backoff with jitter, cap of 3 per component, **Failed** state, per-component `Thử lại x/3`, `retryJob`, `retryOutput`, following the OD-19 answer. | FR-15, SD-20, OD-19                |
| WB-43 | Resume sweep on launch and on `powerMonitor` `resume`; dispatch pause on `suspend`; `powerSaveBlocker` held only while runs are active; uncertain-outcome handling from OD-14; pending and partial filing recovery from OD-20. | SD-11, DG-6, OD-14, OD-20          |
| WB-44 | Process-wide dispatcher: eight jobs, per-job render cap, shared 429 backoff, using the limits set in OD-17.                                                                                                                  | FR-11, NFR-02, D-22, OD-17         |
| WB-45 | Job timeline (`runs[]`, `actions[]`, matching `errorLogs`) and the **Nhật ký lỗi** view with `openLogsFolder`.                                                                                                               | SD-19                              |

### MS-5 — Patterns and lessons

| ID    | Work                                                                                                                                                                       | Traces to                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| WB-50 | Pattern and lesson records: create, edit with revision, archive, remove a lesson the creator created, `pinRecord` with at most 3 pins per table. A lesson requires `step` (`prompt` or `output`) and can record what was done correctly. A removed lesson is absent from later default briefs. No image upload on either. | FR-18, FR-43, SD-24, SD-31, SD-37, NG6, D-37, D-47 |
| WB-51 | Token-budget resolver following the OD-18 answer; the brief's default-selected "sẽ được dùng" list and the snapshot are produced from the same resolved set. Prompt calls receive prompt-step lessons. Render calls receive output-step lessons. | FR-19, FR-44, SD-24, SD-31, M15, M18, D-37 |
| WB-52 | `regenerationCommands` filter, **Soạn bài học** from selected commands, **Lưu bài học** from the contact sheet; nothing is saved without confirmation. A script command pre-fills step `prompt`; a slide command pre-fills step `output`. | FR-43, SD-18, SD-31, D-37 |
| WB-53 | Pattern note and source link on the brief, copied to `meta.json`, never fetched.                                                                                            | FR-13, NG6, NFR-06            |

### MS-6 — Updates and release hardening

| ID    | Work                                                                                                                                                                                                       | Traces to                    |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| WB-60 | Update check against GitHub Releases. Windows: download and run the installer. macOS: download the `.dmg` and show the replacement and Gatekeeper steps. Failure leaves the current version running.        | SD-17, SD-25, Flow A         |
| WB-61 | Update waits for the current paid step to checkpoint; migrations for a changed schema; older prompt templates and model configs kept so pending jobs resume, per the OD-23 answer.                          | DG-7, DG-9, OD-23            |
| WB-62 | Release provenance check on both systems, per the OD-22 answer.                                                                                                                                             | OD-22, SD-25                 |
| WB-63 | Vietnamese launch and update guides for macOS (Gatekeeper, Keychain prompt after update) and Windows (SmartScreen), on the release page and in in-app help.                                                 | SD-25, TR-10                 |
| WB-64 | Local deletion of terminal jobs and drafts, per the OD-21 answer. Retention sentence in **Cài đặt**, queue, job and **Đầu ra**.                                                                             | OD-21, D-26 (deferred), Flow A |

### MS-7 — Release candidate and desktop sign-off

| ID    | Work                                                                                                                                                                                         | Traces to                      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| WB-70 | Run the local portions of AC-01–AC-14, AC-25, AC-27, AC-28, AC-29, AC-30, AC-31, and AC-32 on isolated profiles on macOS and Windows. List each deferred cross-operator clause explicitly rather than marking it passed. Record D-50–D-55 checks with those acceptance items.                           | D-30, D-36, D-37, D-43, D-45, D-46, D-47, D-48, D-49, D-50, D-51, D-52, D-53, D-54, D-55, AC-01–AC-14, AC-25, AC-27–AC-32 |
| WB-71 | Metric extraction queries over local tables and `meta.json` for M7, M8, M10, M11, M14, M15, M16, M17, M18 and M19; rerun VAL-04 on the release build with operators.                                        | §7 metrics, VAL-04             |
| WB-72 | Security pass on the release build: VAL-11 rerun, log sanitizer audit, review of the preload operation list.                                                                                 | SD-12, SD-13, SD-19            |
| WB-73 | Write `implementation-notes.md` (05), `validation-report.md` (06) and `launch-plan.md` (07). Publish `v1.0.0`.                                                                               | Lifecycle                      |

### MS-8 — Carousel remake

| ID    | Work                                                                                                                                                                                         | Traces to                      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| WB-80 | Record SD-30 in `mvp-local.md`. Done with US-42 on 2026-12-27.                                                                                                                                | D-36, SD-30                    |
| WB-81 | `attachRemakeSource` and remake brief: local source slides, including slides from another social channel, no URL fetch, files under `jobs/{jobId}/source/`. The brief has no rights-confirmation step. When a style prompt has already been written from that carousel, fill the remake topic from the carousel. A remake with no stored topic waits for a topic.                                                                                | FR-48, FR-51, FR-62, SD-30, SD-38, SD-43, D-48, D-53, D-54            |
| WB-82 | Remake script and render: keep source order, send the matching source slide plus snapshot locks, contact-sheet review. VAL-16 before merge.                                                  | FR-49, FR-52, AC-25, OD-29, D-54     |
| WB-84 | File an accepted remake with `remake: true`. Source files stay out of the accepted folder.                                                                                                   | FR-53, AC-25                   |

### MS-9 — Style research

| ID    | Work                                                                                                                                                                                         | Traces to                      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| WB-90 | Record the current style-research design in `mvp-local.md`. Done stories US-47, US-53, and US-54 keep historical wording for SD-32, SD-33, and SD-34. D-45 / SD-35 start the run from downloaded posts the operator attaches. D-46 / SD-36 let the operator add, remove, and update criteria. D-48 / SD-38 fill the remake topic from a carousel style-prompt write. D-49 / SD-39 make approval mode the default. D-50 / SD-40 record the default criterion explanations. D-55 / SD-44 record that one run has no maximum post count. OD-30 is resolved as SD-35. | D-43, D-45, D-46, D-48, D-49, D-50, D-55, SD-35–SD-40, SD-44  |
| WB-91 | **Nghiên cứu phong cách**: attach downloaded clips and carousels. A run with no attached post does not start. A four-post run also starts. A URL alone attaches nothing. There is no network picker, channel-naming step, or channel-approval step.                                 | FR-54–FR-57, SD-35, SD-44, D-45, D-55      |
| WB-92 | Keep each attached post under `style-research/{styleId}/` until the operator regenerates that post’s style prompt. A URL is never fetched. VAL-17 before merge. | FR-57, FR-61, D-45, D-55, Q-24, SD-35, SD-44 |
| WB-93 | Write and store one style prompt per attached post with default or adjusted criteria, each section 200 to 300 words. Default criteria use the D-50 explanations until the operator changes them. Three attached posts store 3 prompts. Four attached posts store 4 prompts. The operator can add, remove, and update criteria. A carousel style-prompt write also fills the remake topic. Regenerating one post replaces that post’s previous prompt. Approval mode waits at criteria and at the style prompt.                                   | FR-58–FR-62, FR-46, FR-63, D-43, D-46, D-48, D-49, D-50, D-55, SD-36, SD-38, SD-39, SD-40, SD-44             |
| WB-94 | Brief visual-style picker lists stored post style prompts. A brief uses one only when selected. Default brief does not apply it.                                                                        | FR-04, FR-05, Q-22, D-43             |

## 4. Dependencies and critical path

### External dependencies

| ID   | Dependency                                                                                                   | Owner                       | Blocks                         |
| ---- | ------------------------------------------------------------------------------------------------------------ | --------------------------- | ------------------------------ |
| ED-1 | Studio Anthropic and OpenAI project keys with spend limits; provider confirmation of the shared-key setup.  | Studio account owner (unnamed) | Every paid call, starting MS-0 |
| ED-2 | Lock images for 3 products and 3 characters, 20 fixture briefs, and operator time to review VAL-04.         | Trân and Trúc               | MS-0 gate                      |
| ED-3 | GitHub remote for this repository (DP-01), a public repository for the public update feed (SD-27), and CI runners for macOS arm64, Windows x64, and Windows ARM64 (DP-02). Remote `git@github.com:duytung95nb/social-channel-building-tool.git` is `origin` (2026-12-17, US-02). The repository is public. CI uses `macos-15`, `windows-latest`, and `windows-11-arm`. Draft release `v0.0.0` exists; it is not a published release. | Product owner               | MS-1 installers                |
| ED-4 | Test machines for the DP-02 targets: one Apple silicon Mac (M1) and Windows machines that can install the x64 and ARM64 builds.      | Product owner               | MS-1 demo onward               |
| ED-5 | An OpenAI rate-limit tier that can absorb eight concurrent jobs (OD-17).                                    | Studio account owner        | VAL-06, AC-06                  |
| ED-6 | Operator time on their own computers for the acceptance run.                                                 | Trân and Trúc               | MS-7                           |
| ED-7 | *(Resolved by D-45, 2026-12-29; earlier D-42 resolution remains history.)* Style research needs no network access path. The operator attaches downloaded posts. Fixture posts for the MS-0 spike still need to be prepared. | Engineering | MS-0 style-research spike fixtures |

### Design decisions by milestone

| Must be resolved before | Open decisions (`mvp-local.md` §10)                                   |
| ----------------------- | --------------------------------------------------------------------- |
| MS-0 paid batch         | OD-16 (model, size and reference limits for the studio accounts)      |
| MS-2                    | OD-15 (key entry path and shared-key attribution)                     |
| MS-3 paid runs          | OD-14 (uncertain provider outcome); OD-17 starting values             |
| MS-4                    | OD-19 (partial failure and cancellation), OD-20 (interrupted filing)  |
| MS-5                    | OD-18 (context overflow)                                              |
| MS-6                    | OD-21 (local deletion), OD-22 (release provenance), OD-23 (in-flight upgrades). OD-28 is resolved as SD-27. |
| MS-8                    | OD-29 (remake source acceptance, VAL-16)                                                                    |
| MS-0 style-research spike | OD-30 is resolved as SD-35. The spike records the fixture attach and prompt-write result.                               |
| MS-9                    | US-52 records the MS-0 harness result first. App VAL-17 still runs before prompt-write merges. OD-30 is resolved. |

### Critical path

```mermaid
flowchart LR
  ED1["ED-1 studio keys"] --> MS0["MS-0 spikes"]
  ED2["ED-2 operator fixtures"] --> MS0
  ED3["ED-3 repo and CI"] --> MS1["MS-1 skeleton"]
  MS1 --> MS2["MS-2 keys and catalog"]
  MS0 --> MS3["MS-3 first carousel"]
  MS2 --> MS3
  MS3 --> MS4["MS-4 resilience"]
  MS3 --> MS5["MS-5 patterns and lessons"]
  MS4 --> MS6["MS-6 updates"]
  MS5 --> MS8["MS-8 carousel remake"]
  MS3 --> MS8
  MS8 --> MS9["MS-9 style research"]
  MS0 --> MS9
  MS9 --> MS7["MS-7 sign-off"]
  MS6 --> MS7
```

The critical path is ED-1 → MS-0 → MS-3 → MS-4 → MS-6 → MS-7, with MS-8 after MS-3 and MS-5, and MS-9 after MS-8 and the MS-0 style-research spike, both before MS-7. MS-1 and MS-2 fit inside the wait for keys, fixtures and operator review. The style-research spike can run while US-06 waits on operator review. With one engineer MS-5 runs after MS-4; a second engineer could run MS-5 alongside MS-4 (DP-05).

Story-level edges, including which MS-5 stories can start beside MS-4, are in the [user-story index](user-stories/README.md#dependency-graph). Node color and label follow each story's status.

## 5. Test and validation activities per milestone

**Test approach (proposal; tooling recorded in `implementation-notes.md` once chosen).** Unit tests for pure logic: `resolveBriefContext`, the state machine, retry classification, the slug helper and the log sanitizer. Integration tests run the main-process pipeline against fake providers with scripted failures and process kills. A packaged smoke test launches the CI-built app on both systems. Real provider calls only where the table says so.

| Milestone | Automated tests                                                                                                                         | Spike or manual evidence                                                                                                               | Requirement evidence                     |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| MS-0      | None required; the harness is throwaway. Style-research attach and word-count guards may still have fixture tests.            | VAL-03 (20 briefs, valid JSON first time or after one repair). VAL-04 contact sheets reviewed by Trân and Trúc, with latency and file size, using the tracked sample-execution sheets. VAL-17 harness: attach fixture downloaded posts, including a four-post run, and one `claude-haiku-5-5` prompt write per attached post using the D-50 default explanations. | FR-07, NFR-01, NFR-04, AC-10 (script half), FR-54, FR-57, FR-58, SD-35, SD-40, SD-44 |
| MS-1      | Migration runner; sanitizer; output probe success and failure; preload exposes only listed operations.                                 | Install both installers; port check shows no listener; unsigned-launch steps observed on each system.                                 | D-32, SD-13, VAL-11 (port part)          |
| MS-2      | Credential storage refuses when encryption is unavailable; revision conflict; content-addressed upload never overwrites; product save missing pack shot, label, or size is rejected.                | VAL-11 full: no plaintext key in `studio.sqlite` or `credentials.enc`, bridge returns `last4` only, fresh install blocks briefing. Save a packaged product with pack, label, and size.     | AC-13 (setup half), AC-14, FR-02, FR-16, D-52         |
| MS-3      | Script JSON schema, slide guard and repair; resize output is 1080×1920 JPEG; snapshot survives a mid-flight catalog edit; idempotent submit; `meta.json` fields complete; file step marks `filed` once. Default approval mode waits after the script. Automatic mode continues to slides. | One real carousel per system on the default approval path; compare `meta.json` with `job.snapshot`. On the contact sheet, confirm the featured product and character appear on the slides the story places them on. Rerun 5 of the VAL-03 fixtures, including the non-hair-care packaged-product brief, through the app pipeline (proposal). | AC-01, AC-02, AC-04, AC-10, AC-13, M7, M8, M10, D-51 |
| MS-4      | Fake-provider runs: 3/3 cap per component, finished slides not re-requested, kill at each checkpoint, drop during render, double-click conflict. | VAL-06 eight real jobs with a run report; VAL-10 kill and restart; VAL-14 sleep, wake and power assertion on both systems; VAL-15 retry UI and logs. | AC-03, AC-06, AC-07, FR-15, DG-6          |
| MS-5      | Resolver: pins first, newest-first, budget overflow cases from OD-18; preview equals snapshot; prompt-step call receives only prompt lessons; output-step call receives only output lessons; no auto-created lesson. A removed lesson is absent from later default briefs. | VAL-15 compose-a-lesson part.                                                                                                          | AC-09, AC-11 and AC-12 (own-record halves), AC-27, AC-30, M15, M18 |
| MS-6      | Migrations from each prior schema fixture; pending-job resume with an older template version.                                          | VAL-12 and VAL-13: `rc.1` → `rc.2` on both systems with a saved key and a finished slide; blocked-update path keeps the old version.  | DG-9, SD-17, SD-25                        |
| MS-8      | Remake brief rejects a missing source, a video file, and a URL-only submit. The brief has no rights-confirmation control. Fake remake script returns the source slide count. Filing writes `remake: true` and omits source files. After a carousel style-prompt write, the remake topic is filled. | VAL-16: one three-slide remake on the default models, with operator review of pack and face. Source slides may have been saved from another social channel.                                          | AC-25, AC-31, FR-48, FR-49, FR-51–FR-53, FR-62, OD-29, D-48, D-53, D-54   |
| MS-9      | A run with no attached post does not start. A four-post run starts. A URL alone attaches no post. Criterion word-count guard. Three attached posts store 3 prompts. Four attached posts store 4 prompts. Default criteria follow the D-50 explanations. Criteria add/remove/update change the next generated prompt. Default brief omits an unselected post style. Posts remain until the operator regenerates that post’s style prompt. A carousel style-prompt write fills a remake topic. Approval mode waits at criteria and at the style prompt. | VAL-17 on the app path: attach downloaded posts, one prompt per attached post, D-50 default explanations, a four-post run, criteria adjustment, remake topic fill, and brief selection. The MS-0 harness result from US-52 is prior evidence, not a substitute for this app run. | AC-28, AC-29, AC-31, AC-32, FR-54, FR-57–FR-63, D-43, D-45, D-46, D-48, D-49, D-50, D-55, SD-35–SD-40, SD-44 |
| MS-7      | Full suite on the release commit.                                                                                                       | Acceptance run by operators; VAL-04 rerun; security pass.                                                                              | AC-01–AC-14 local portions, AC-25, AC-27–AC-32, D-30, D-36, D-37, D-43, D-45, D-46, D-47, D-48, D-49, D-50, D-51, D-52, D-53, D-54, D-55 |

Results, defects and operator findings go to `docs/06-validation/validation-report.md`, kept separate from metadata comparisons as the desktop acceptance note in `mvp-local.md` requires. The 2026-12-17 MS-1 record in that report leaves the milestone gate open: local tests passed on one Mac, and the installers, the output-folder failure, and the port check on both systems have not run.

## 6. Data, migration, rollout, and operational work

- **Data.** Each computer starts empty (`mvp-local.md` §9). There is no import in Phase 1. The schema carries a version from MS-1 so every later release migrates forward.
- **Migration safety (proposal for OD-23).** Copy `studio.sqlite` to a versioned backup before applying a migration, so reinstalling the previous release can restore it. This is a design change and needs an SD entry before WB-61 implements it.
- **Versioned instructions.** Prompt templates and model configs are files with versions. A release keeps every version that a pending job may reference (DG-7).
- **Rollout.** Internal `0.x` builds go to engineering test machines. An optional operator pilot follows MS-4 or MS-5 (DP-04). R1 goes to Trân and Trúc through the GitHub Release. Communication, support and rollback detail belong in `launch-plan.md`.
- **Operations.** No hosted service, monitoring or telemetry is built. The studio account owner keeps provider spend limits and a key-rotation procedure (replace the key in **Cài đặt** on both computers). Support is the **Nhật ký lỗi** view and the logs folder, which the operator can send to engineering.
- **Rollback.** Reinstall the previous installer. That works without data loss only when the schema did not change or the migration backup is restored; `launch-plan.md` must state which.

## 7. Risks and mitigations

| ID   | Delivery risk                                                                                                                   | Mitigation                                                                                                                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DR-1 | No engineer is assigned, so no date can be set.                                                                                 | DP-05. Estimates stay labelled as assumptions until an owner re-estimates after MS-1.                                                                   |
| DR-2 | VAL-04 shows pack or face drift, or broken Vietnamese diacritics, at the default model and quality (TR-1).                      | Runs first, in MS-0. DP-03 chooses between tuning defaults, raising quality, or revisiting SD-22 before UI work.                                       |
| DR-3 | The configured model IDs, sizes or reference limits differ for the studio accounts from what the design verified (OD-16).       | Request fixtures against the studio accounts in MS-0 before any batch spend.                                                                           |
| DR-4 | Shared provider quota throttles eight jobs past three retries (TR-2).                                                           | ED-5 and OD-17 before VAL-06; the dispatcher limit is configuration, not code.                                                                          |
| DR-5 | Native SQLite module or `safeStorage` behaves differently per system, architecture or after an unsigned update (TR-10).         | Installers from MS-1; VAL-12 and VAL-13 in MS-6 on macOS arm64, Windows x64, and Windows ARM64. DP-02 is resolved (2026-12-17).                         |
| DR-6 | A private repository would force the updater to carry a token, which conflicts with shipping no secrets in the installer.      | **Resolved 2026-12-17 as SD-27:** the repository and the update feed are public, so the installer carries no token. The GitHub visibility setting is not switched yet. |
| DR-7 | Operator time for fixtures, VAL-04 review and acceptance is not scheduled.                                                      | ED-2 and ED-6 named in this plan; book the sessions when MS-0 starts.                                                                                   |
| DR-8 | Spike and acceptance runs spend real API budget with no agreed ceiling.                                                         | WB-01 spend limits; `usageEvents` and provider consoles show spend per spike in the validation report. New MS-0 spike calls use `claude-haiku-5-5`, and `quality: low` if an image plumbing check is required. US-06 reviews the existing default-model contact sheets instead of buying the VAL-04 batch again. |
| DR-9 | An open design decision is answered inside code and the design document drifts.                                                 | Section 4 gates; the definition of done requires an SD entry before the code that depends on it merges.                                                 |
| DR-10 | Style research is built in MS-9 before the fixture attach and prompt-write path is recorded (TR-12).                           | US-51 and US-52 run in MS-0. A failed prompt write is a recorded fail. MS-9 does not start post attach until US-52 is Done. OD-30 is resolved as SD-35.           |

## 8. Ownership and decision points

| Role                         | Person                     | Owns                                                                                     |
| ---------------------------- | -------------------------- | ---------------------------------------------------------------------------------------- |
| Product owner                | Repository owner (assumption) | DP-04, DP-05, DP-07; ED-3, ED-4; scope changes in `product-definition.md`. OD-28 is resolved. |
| Engineering lead             | Unassigned                 | OD-14–OD-23; all WB items; estimates; implementation and validation documents     |
| Studio account owner         | Unnamed                    | ED-1, ED-5; spend limits; key rotation                                                   |
| Operators                    | Trân, Trúc                 | ED-2, ED-6; prompt template review; VAL-04 judgement; DP-03 input; acceptance run        |

| ID    | Decision                                                                                                                                         | Owner                         | Needed by       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | --------------- |
| DP-01 | **Resolved 2026-12-15:** this repository stores the app code and publishes the installers and source. **Visibility resolved 2026-12-17 as SD-27:** the repository is public. | Product owner                 | Done            |
| DP-02 | **Resolved 2026-12-17:** macOS Apple silicon (M1, arm64). Windows x64 and Windows ARM64. Intel macOS is not a target. The Windows version was not named. | Product owner with operators  | Done            |
| DP-03 | Go or change after VAL-04: keep defaults, change model or quality, or revisit image-rendered text (SD-22).                                      | Operators and engineering lead | MS-0 gate       |
| DP-04 | Whether operators get a pre-release pilot build after MS-4 or MS-5, accepting that they may reinstall by hand before the updater exists.        | Product owner                 | End of MS-4     |
| DP-05 | Staffing: one engineer (serial plan) or two (MS-5 in parallel with MS-4).                                                                       | Product owner                 | Start of MS-0   |
| DP-06 | Adopt backup-before-migration as part of the OD-23 answer.                                                                                      | Engineering lead              | Before WB-61    |
| DP-07 | Ship R1 after MS-7 evidence is recorded.                                                                                                         | Product owner                 | End of MS-7     |

## 9. Definition of done

**Work item.** Merged with automated tests for its logic; CI green on macOS and Windows; user-facing strings in the Vietnamese resource file; errors go through the SD-19 logger and the sanitizer; no secret reaches logs or the renderer; any design decision it depends on is already an SD entry; any deviation from `mvp-local.md` is recorded in `implementation-notes.md`.

**Milestone.** Its gate in section 2 is met on CI-built installers on both systems; evidence is recorded in `validation-report.md`; this plan's status, estimates and risks are updated.

**R1.** The criteria in [section 1](#first-releasable-increment-r1) are met, `launch-plan.md` exists, the Vietnamese guides are on the release page, and DP-07 is recorded.

## 10. Deferred work

Not planned here; each item stays in the document named.

- Shared output store, shared learning and catalog, selecting another operator's records, the cross-operator halves of AC-02, AC-04, AC-05, AC-11, AC-12 and AC-14, Google sign-in (D-25), 30-day hosted retention (D-26), shared revision history (NFR-09), and import (hosted OD-24–OD-27): [`hosted-enhancement.md`](../02-product-definition/hosted-enhancement.md), designed in [`solution-design.md`](../03-solution-design/solution-design.md).
- Anchor-slide referencing (VAL-05, OD-05) and the visual checker (FR-26–FR-28): Next, [`next-phase.md`](../02-product-definition/next-phase.md).
- Video (FR-20–FR-25), cost per piece (FR-31), send-back reporting (FR-32): Next, [`next-phase.md`](../02-product-definition/next-phase.md).
- Video remake (FR-50, AC-26, US-45): Next, with the video path, [`next-phase.md`](../02-product-definition/next-phase.md).
- Listing channels or fetching posts from a Douyin, TikTok, or RedNote API: excluded by D-45. The operator attaches downloaded posts.
- Publishing to TikTok (FR-40), weekly slate (FR-29, FR-30), shared queue (FR-42), server-managed keys (FR-47): Later, [`later-phase.md`](../02-product-definition/later-phase.md).
- Code signing, notarization and silent macOS updates: excluded from Phase 1 by SD-25.
- Off-machine backup: accepted Phase 1 limit (TR-8).

## Stage exit

**Stage 04 exit not yet met.**

Met: the first releasable increment (R1) is defined; work is ordered by dependency and risk, with the image-quality and packaging risks first; every milestone has a verification gate; external dependencies and design decisions are listed against the milestone they block. OD-30 is resolved as SD-35. D-43 is recorded as one prompt per attached post. D-45–D-49 are recorded as SD-35–SD-39. D-50–D-55 are recorded as SD-40–SD-44. This pass aligned the plan with the 2026-12-30 product-definition wording review, with D-45–D-49, and with the closed product questions D-50–D-55.

Unmet: no engineering owner (DP-05); ED-1 has no answer, so the MS-0 spike cannot start; ED-4 test machines are still needed to install the CI artifacts; estimates have not been reviewed by the engineer who will do the work. OD-28 and DP-02 are answered. The repository is public, CI runners have built the three unsigned installers, and draft release `v0.0.0` exists. That does not close the MS-1 gate, which still requires those CI-built installers on both systems, no TCP listener there, and the D-32 failure message on those installers.

Next owner: Product owner for DP-05, for switching the repository to public, and for ED-3 runners and ED-4 machines; studio account owner for ED-1; then the engineering lead to re-estimate and start MS-0 and MS-1.
