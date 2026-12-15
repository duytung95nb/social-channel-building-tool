# MVP — Electron desktop app

Source: [`product-definition.md`](../02-product-definition/product-definition.md) (draft), with evidence from [`IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md) and [`CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md).

Status: **draft**. This is the first-build option (D-28). Revised 2026-12-15: the operator installs one Electron app for Windows or macOS. The hosted studio is unchanged in [`solution-design.md`](solution-design.md).

The operator downloads one installer for their system and opens the app. Node runs inside that app. API keys and the rest of the studio data stay in Electron’s user-data folder on that computer. A new release replaces the app and leaves that folder in place. Nothing is deployed to a service the studio has to keep up. Each release also publishes the source that built that installer, and **Cài đặt** shows the version.

Centralized outputs and centralized learning stay in [`solution-design.md`](solution-design.md) (AppSync, Lambda, Atlas, R2, and a private GitHub repo per operator). That design is kept so local data can move later. It is not part of this MVP.

Phase 1 is the carousel path one operator can finish on their own machine: FR-01–FR-17, FR-46, NFR-01–NFR-04, NFR-06, and that operator’s own patterns and lessons (FR-18, FR-19, FR-43, FR-44). A brief still generates when those sets are empty (D-04). The shared output store, the shared learning store, Google sign-in (D-25), and the 30-day hosted retention date (D-26) wait for the enhancement.

Labels used here:

- **Decision (SD-xx)**: a design choice this document makes. It can be revised without changing the product definition.
- **Proposal**: a recommended default that a validation spike (VAL-xx) has to confirm.
- **Verified**: a platform limit or price checked against vendor documentation. Limits change, and the vendor page is the authority. This MVP adds no new vendor checks. Hosted figures cited below were checked on 2026-12-14 or 2026-12-15 in [`solution-design.md`](solution-design.md).
- **Assumption**: a planning number, or a reading of D-28, not measured.
- **Open decision (OD-xx)**: section 10 of this phase, unless the id already belongs to the enhancement.

**Assumption.** “Centralized learning” means a store both operators can read, where a brief can select the other operator’s products, characters, styles, patterns, and lessons (D-16). Phase 1 still stores the patterns and lessons this operator saves, and loads those on their own briefs. OD-12 can move that personal library into the enhancement.

## 1. Design goals and requirement mapping

### Design goals

| ID   | Goal                                                                                                                                          | Why                                                                               |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| DG-1 | The operator installs one app for Windows or macOS. That app is the whole local studio.                                                       | D-28, C13. The hosted stack stays in [`solution-design.md`](solution-design.md).  |
| DG-2 | Phase 1 adds no infrastructure bill. Generation spend is the operator’s own API keys.                                                         | User constraint. FR-46, R2.                                                       |
| DG-3 | Accept writes a folder of files on this computer, in the layout the enhancement will file. The operator can open that folder outside the app. | FR-12, D-02. The shared output store is the enhancement (D-18, D-28).             |
| DG-4 | Zero prompt pastes between tools for a carousel.                                                                                              | M7, P2.                                                                           |
| DG-5 | This computer’s records are the whole working set.                                                                                            | Phase-1 reading of D-16. Selecting another operator’s records is the enhancement. |
| DG-6 | A paid generation that finished is never paid for again because the process crashed, was quit, or the computer slept.                         | FR-46 spends the operator’s money.                                                |
| DG-7 | Vendor model IDs and prompt templates are versioned files, not code paths.                                                                    | Models retire. NFR-04.                                                            |
| DG-8 | The job, the snapshot, and the accepted folder use the same shape as the enhancement, so a later import copies them.                          | Section 9.                                                                        |
| DG-9 | A release update replaces the app and leaves keys and studio files on the computer. The release publishes the source of that version.         | D-28, SD-12, SD-17. Supersedes the Docker checkout as the update path.            |

### Architecture in one paragraph

The operator installs one Electron app, built for Windows or for macOS. The window is the Vietnamese React UI. The Electron main process is the local runtime: it holds SQLite, writes files, and calls the model APIs. The renderer cannot use Node and cannot see API keys. It talks to the main process through a preload bridge. The main process stores the catalog, the queue, this operator’s patterns and lessons, and the revision history in a SQLite file under Electron’s user-data folder. API keys are encrypted with Electron’s `safeStorage` (macOS Keychain / Windows DPAPI) and stored in a separate user-only file (`credentials.enc`) in that same folder, while SQLite stores only non-secret key metadata (`last4`, fingerprint, verification status). Lock images, slide drafts, and accepted carousels are ordinary files in that same folder. Generation runs in the main process. The script step calls the Anthropic API, then the slide steps call the OpenAI Image API, both with keys decrypted in main-process memory for each call. Each finished paid step is written to SQLite and to disk before the next paid call. The window hears progress as an app event and refetches the job. There is no listening port, no sign-in service, no database server, and no object store. While a run is active, the main process prevents idle system sleep (the display can still dim and lock) and releases that hold when no runs are active. Forced sleep (closing the lid or manual Sleep) or quitting the app pauses generation; waking the computer or reopening the app resumes unfinished runs from the last checkpoint. When a release is published, the app downloads it, replaces itself, and reopens with the same user-data folder.

### Requirement mapping (phase 1)

| Requirement                     | Design path                                                                                                                                                                                                                               | Section |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| FR-01, M9                       | One profile per data directory. Jobs exist only on this computer. The other operator has no route to them.                                                                                                                                | 3, 6    |
| FR-02, FR-03, FR-04, D-23       | Local products, characters, and styles, with `createdBy` set to this profile. Product type is free text. Many styles. The other operator’s records are not here.                                                                          | 4       |
| FR-05                           | One brief schema shared by client and server. Topic, product, character, format `carousel` required. Style falls back to this profile’s default.                                                                                          | 2, 5    |
| FR-06, NFR-03                   | On submit the server copies product, character, style, and the loaded patterns and lessons into `job.snapshot`. Lock images are content-addressed and never overwritten.                                                                  | 4       |
| FR-07, NFR-04, NG10, D-21, D-27 | Local `script` step (Claude, versioned SOP carousel template) then `render` steps (OpenAI image edits with lock references). No fixed slide count. The queue shows **Generating script**, then **Generating slides**.                     | 2, 5    |
| FR-08, D-08                     | `scriptApproval` flag. Opt-in stops at **Awaiting script approval**. A default brief moves from script to slides with no stop.                                                                                                            | 2, 4    |
| FR-09, FR-10                    | Contact sheet. Regenerate rewrites and renders only the marked slides. Every regeneration command is stored in `regenerationCommands` for composing lessons later (SD-18).                                                                | 2, 4, 5 |
| FR-11, NFR-02, D-22             | Up to eight runs in this process at once. Per-job render concurrency is capped. 429 responses back off and retry. Idle sleep is blocked while runs are active; forced sleep pauses runs until wake, and quit pauses until the next start. | 5, 7    |
| FR-12, FR-17, M10, D-02         | Accept writes this computer’s output folder and `meta.json`. `job.output.status` tracks the write. There is no publish action.                                                                                                            | 4, 5    |
| FR-13, NG6, NFR-06              | Pattern note and source link are stored as text. The server never fetches the link. No “save frames” path exists.                                                                                                                         | 5, 6    |
| FR-14                           | The server rejects regenerate, drop, and script send-back without a reason from the fixed list.                                                                                                                                           | 5       |
| FR-15                           | **Failed** state with per-component retry count (capped at 3 automatic retries) and readable error visualized on the corresponding UI component (script, prompt rewrite, individual slide, output filing) for targeted manual retry (SD-20). All phase errors are logged for tracing (SD-19). | 2, 4, 5, 7 |
| FR-16, D-07, D-12               | Optimistic `revision` and a local revision log (who, when, which fields). On this computer the only editor is this profile.                                                                                                               | 4       |
| FR-18, FR-43                    | This operator can save patterns and lessons on this computer. A send-back never auto-creates a lesson; stored regeneration commands (`regenerationCommands`) can be reviewed later to explicitly compose lessons (SD-18). No frames are stored. | 2, 4    |
| FR-19, FR-44, M15               | A brief loads this computer’s own approved patterns and active lessons. Empty is allowed. Another operator’s records cannot be selected until the enhancement.                                                                            | 5       |
| FR-45                           | The brief applies one product, one character, and one style from this computer. Creating a style saves it to this profile and applies it.                                                                                                 | 2, 5    |
| FR-46, M16, D-17, D-24          | Keys stored for this computer. Every Claude and OpenAI call for a job uses those keys. `usageEvents` records the key fingerprint.                                                                                                         | 5, 6    |
| NFR-01                          | Vietnamese UI, Vietnamese prompt templates, UTF-8. Output paths use an ASCII slug.                                                                                                                                                        | 2, 5    |

### Deferred to the enhancement

These requirements stay in the product definition. This MVP has no shared place to satisfy them. Their path is [`solution-design.md`](solution-design.md).

| Deferred                                                                                                                                                                                              | What phase 1 does instead                                                                                                       | Hosted path                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Shared output store, the other operator’s output group (centralized D-18, the cross-operator half of AC-04)                                                                                           | Accept writes this computer’s folder. `meta.json` already carries the creator.                                                  | [`solution-design.md`](solution-design.md) SD-04, Flow E       |
| Shared learning and catalog: view or select another operator’s products, characters, styles, patterns, or lessons (D-16, the cross-operator half of FR-19, FR-44, FR-45, AC-05, AC-11, AC-12, NFR-05) | This computer holds one operator’s records. Import later keeps `createdBy` so they do not become the other operator’s defaults. | [`solution-design.md`](solution-design.md) sections 2, 4, 5, 6 |
| Google sign-in for any account (D-25, NFR-05)                                                                                                                                                         | A local profile. No identity provider.                                                                                          | [`solution-design.md`](solution-design.md) SD-06               |
| 30-day hosted retention and the removal date in the UI (D-26)                                                                                                                                         | Files stay until the operator deletes them. Settings say that.                                                                  | [`solution-design.md`](solution-design.md) lifecycle           |
| Revision history visible to both operators (NFR-09)                                                                                                                                                   | History is stored locally for this profile.                                                                                     | [`solution-design.md`](solution-design.md) `recordRevisions`   |
| NFR-07, NFR-08, video, checker, slate, publish, shared queue, centralized model account                                                                                                               | Unchanged. They were already Next or Later.                                                                                     | [`solution-design.md`](solution-design.md) section 9           |

FR-01’s privacy test holds in phase 1 because the other operator is not on this computer. The enhancement adds the same rule as an API check once a shared API exists.

## 2. End-to-end user flows

Screens, in Vietnamese by default: **Hàng đợi**, **Brief mới**, **Job**, **Thư viện** (products, characters, styles, patterns, lessons), **Đầu ra**, **Cài đặt**.

There is no second-operator tab and no Google button in this phase.

### Flow A: install, start, and update

1. The operator downloads one installer for their system: a macOS disk image, or a Windows installer. They install that app and open it. That installer is the only setup step.
2. First launch asks for a display name, an Anthropic API key, and an OpenAI API key. The main process checks each key with a cheap read call, encrypts it with Electron’s `safeStorage` into `credentials.enc` in the user-data folder, writes non-secret metadata (`last4`, fingerprint, verification time) into SQLite, and shows only the last four characters and the verification time. Accepted carousels are written under `output/` in that folder. **Cài đặt** can open the folder.
3. If either key is missing, the queue shows a banner and **Brief mới** is disabled, with a link to settings.
4. On launch, and from **Cài đặt**, the app checks the latest GitHub Release. When a newer release exists, the operator can download it. The app replaces itself and reopens. The user-data folder is outside the install, so keys, catalog, jobs, and accepted files stay where they were. **Cài đặt** shows the running version and the link to the source published with that release.
5. Settings states that keys and files stay in the user-data folder on this computer until the operator deletes them, and that an update does not upload that folder. It does not show a 30-day removal date. That date returns with the hosted copy (D-26).
6. If a generation is in progress, the update waits until the current paid step is checkpointed, then restarts. The next launch resumes from that checkpoint (SD-11). If the download fails, the current version keeps running.

### Flow B: brief a carousel and clear it (JTBD-1)

1. **Brief mới**: topic (free Vietnamese text), product picker, character picker, style picker, optional pattern note and source link, and a “duyệt kịch bản trước” toggle, off by default.
   - Each picker lists only this computer’s records.
   - Style: pick a stored style or **Tạo phong cách mới**, which saves a style owned by this profile and applies it (D-23).
   - Patterns and lessons: this computer’s own active records are listed as “sẽ được dùng”. The operator can archive one of their own records in the library so it stops loading by default (OD-07).
2. Submit. The server validates, resolves context, writes the job with its snapshot, and starts a `generate` run. The queue shows **Generating script** (Đang viết kịch bản). The operator can brief the next job immediately (FR-11).
3. If script approval is on: when the script is ready the job moves to **Awaiting script approval**. **Duyệt** moves it to **Generating slides** (Đang tạo slide) and starts a render run. **Gửi lại** needs a reason and an optional note, stores that command in `regenerationCommands` for composing lessons later (SD-18), returns the job to **Generating script**, and regenerates the script. **Bỏ** needs a reason.
4. If script approval is off: when the script step finishes, the job moves straight to **Generating slides** and the same run renders the slides (D-27, FR-08).
5. Rendering finishes and the job moves to **Needs review**. The contact sheet shows ordered slides with the on-slide text and caption.
6. The operator chooses one of:
   - **Chấp nhận**. The job becomes **Accepted**. Filing shows “Đang lưu…” until the folder write finishes, then “Đã lưu”, with an action that opens the folder.
   - Select one or more slides, then **Tạo lại**. A reason is required and a correction note is optional. The command (`reason`, `note`, marked slide indexes, and job context) is stored in `regenerationCommands` for composing lessons later (SD-18). The job moves to **Regenerating**, then back to **Needs review**. Unmarked slides are unchanged.
   - **Bỏ**, with a reason.
7. On failure, automatic retries are capped at **3** per component (SD-20). While retrying, the corresponding UI component shows its retry counter (for example, `Thử lại 2/3`). Once retries are exhausted (`3/3`) or a non-retryable error occurs, the job shows **Failed** and visualizes the failure directly on each affected component—the **script panel**, **prompt-rewrite step**, individual **slide card**, or **output filing block**—with its readable error, expandable error trace, and a targeted manual **Thử lại** button on that component (plus a job-level **Thử lại tất cả mục lỗi** shortcut and **Bỏ**). Already-rendered slides stay visible and are not re-paid (DG-6). Retrying a failed script returns to **Generating script**; retrying one or more failed slides returns to **Generating slides** (or **Regenerating** when the failed run was a regenerate).
8. The job page states that this copy lives on this computer. It does not promise a removal date.

### Flow C: keep the catalog honest (JTBD-2, FR-16)

- The operator creates or edits a product (name, product type in their own words, lock images such as pack shot and label, size note), character (face, hair, wardrobe images and descriptions), or style (description, reference images).
- Saving needs the current `revision`. If another tab on this computer saved first, the server returns a conflict and the UI reloads the record.
- Records are never hard-deleted. The operator can archive a record, which hides it from pickers. Existing snapshots keep it.

### Flow D: patterns and lessons on this computer (JTBD-3)

- **Mẫu đã duyệt**: hook, story shape, visual style, product moment, optional source link. No image upload exists (NG6).
- **Bài học**: note and reason (pack, face, hands, story, copyright, or other). Saving is explicit. A send-back or slide regenerate never auto-creates an active lesson (FR-43).
- Every regeneration command (slide **Tạo lại** and script **Gửi lại** with its reason, correction note, target slides, and product/character/style context) is saved in `regenerationCommands` (SD-18). In **Thư viện → Bài học** (and from the contact sheet), the operator can filter past regeneration commands by reason, product, character, or style, select one or more commands, and click **Soạn bài học** to pre-fill a draft lesson before explicitly confirming the save.
- The contact sheet also offers **Lưu bài học**, which pre-fills the reason and note from the action just taken. The operator still confirms the save.
- These records stay on this computer. The other operator does not see them until the enhancement imports them as this operator’s records (D-16).

### Flow E: output on this computer (D-02, D-28)

**Đầu ra** lists accepted pieces on this computer, with filters for product, character, style, and date. Each piece opens a preview, the `meta.json` fields, a download-zip action, and the folder. There is no GitHub link and no expiry line.

### Unhappy paths in the flows

- A rejected, missing, or undecryptable key (for example, after copying the user-data folder to another computer) blocks new briefs and shows the settings banner asking the operator to re-enter the key. A job already running fails with the key message and can be retried after the key is replaced.
- Idle sleep, forced sleep, quit, or crash mid-run: active runs hold an idle-sleep blocker so stepping away does not stop generation (the screen can still lock). Forced sleep (lid close, manual Sleep, or low battery) pauses new step dispatch and automatically resumes on wake without restarting the app. Quit or crash resumes on the next launch. Finished slides are not requested again.
- The output folder is missing or not writable: the job stays **Accepted**, `output.status` is `failed`, and **Thử lưu lại** retries the folder write. Slides already rendered stay in the draft folder.

## 3. System context and component responsibilities

```mermaid
flowchart LR
  UI["Electron window: React UI"] -->|"preload bridge"| MAIN["Electron main process"]
  MAIN --> DATA[("User-data folder: SQLite, keys, catalog, drafts, accepted files")]
  MAIN -->|"this computer's key"| ANT["Anthropic Messages API"]
  MAIN -->|"this computer's key"| OAI["OpenAI Image API"]
  REL["GitHub Release"] -->|"app update"| MAIN
```

| Component                             | Responsibility                                                                                                                                                                               | Notes                                                                                                                                                                                   |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Electron app                          | One installer per system. macOS disk image and Windows installer. The operator installs and opens that app (SD-10).                                                                          | Node is inside the app. The operator does not install it.                                                                                                                               |
| Renderer (Vite + React + TypeScript)  | Screens in section 2. Vietnamese strings. Sends the operations in section 5 across the preload bridge, listens for progress, and refetches the job. Holds no provider keys and no Node APIs. | `contextIsolation` is on. `nodeIntegration` is off. The same screens can later grow the hosted client’s Google sign-in and other-operator tabs.                                         |
| Main process                          | Validation, the local profile, context resolution, snapshots, the pipeline, power-save and wake handling, folder writes, and progress events.                                                | This is the local runtime. It does not listen on a port (SD-13).                                                                                                                        |
| Preload bridge                        | Exposes the operation names to the renderer and nothing else.                                                                                                                                | The renderer cannot read `credentials.enc`, `studio.sqlite`, or call `safeStorage`.                                                                                                     |
| User-data folder                      | SQLite system of record, OS-encrypted API keys (`credentials.enc`), catalog images, slide drafts, and accepted carousels.                                                                    | Electron’s `userData` path for this app. On macOS that is under `~/Library/Application Support/`. On Windows it is under `%APPDATA%`. It is outside the install and survives an update. |
| App updater                           | Checks GitHub Releases, downloads the newer installer, and restarts into it (SD-17).                                                                                                         | The feed is the release for this app. Signing and notarization are a delivery step so the OS opens the update quietly (OD-13). Prices were not re-checked here.                         |
| Anthropic Messages API                | Script and slide prompts, and prompt rewrites on regenerate. Called with this computer’s key.                                                                                                | Model ID is configuration. Structured output is chosen in VAL-03, the same spike as the enhancement.                                                                                    |
| OpenAI Image API (`/v1/images/edits`) | Slide images from the slide prompt plus reference images. Called with this computer’s key.                                                                                                   | The enhancement records the verified request shape: up to 16 reference images, JPEG or WebP output, base64 response. Phase 1 uses that shape. Model choice remains OD-02.               |

The user-data folder is on the operator’s disk. It is not a bucket, not a Git remote, and not inside the installer.

### Why checkpoints in SQLite instead of a hosted workflow (SD-11)

A carousel run makes one Claude call, then N image calls that each take tens of seconds to minutes. The SOP records 5–10 minutes per image including fixes (C8). The local pipeline keeps the same rule as the enhancement’s durable function, without a workflow service:

- The main process writes the step result, then starts the next paid call. A crash, a quit, or a forced sleep resumes from that row, so a finished image is not bought again (DG-6).
- A pool inside the main process renders slides with a concurrency cap. Eight jobs can be in flight together (FR-11).
- Step retries with backoff cover 429s and transient 5xx responses.
- While any run is active (`Generating script`, `Generating slides`, `Regenerating`, or `file`), the main process calls Electron’s `powerSaveBlocker.start('prevent-app-suspension')` and releases it (`powerSaveBlocker.stop`) as soon as no active runs remain. That prevents macOS and Windows idle system sleep when the operator steps away, while still letting the display dim and lock. **Proposal:** hold the blocker by default on AC power, with a setting in **Cài đặt** for battery power (checked via `powerMonitor.isOnBatteryPower()`).
- On `powerMonitor` `suspend`, the main process stops dispatching new paid steps so calls are not fired into a dropping network connection. On `resume`, it runs the same checkpoint resume sweep as app launch, continuing unfinished runs automatically without requiring an app restart.

Human waits (script approval, review) happen between runs, not inside them. No run is held open—and no power-save blocker is held—while the operator is away at approval or review.

Forced sleep (closing a laptop lid, manually clicking Sleep, or critical battery) and power-off remain an accepted phase-1 limit (D-28). Standard macOS and Windows desktop apps cannot keep executing while the OS is suspended; off-machine execution stays in [`solution-design.md`](solution-design.md).

## 4. Data model and lifecycle

### Tables (SQLite)

The columns match the enhancement collections so an import is a copy. Job payload fields that the enhancement stores as one Mongo document live in a JSON column, with real columns for the fields the queue filters on.

| Table             | Key fields                                                                                                                                                                                                                                                     | Notes                                                                                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profile`         | `id`, `displayName`, `outputFolder`, `defaultStyleId`, `createdAt`                                                                                                                                                                                             | One row per user-data folder (SD-16). `outputFolder` is `output/` inside that folder. `id` is the `ownerId` and `createdBy` written on every record.                                                 |
| `credentials`     | `provider` (`anthropic`, `openai`), `last4`, `fingerprint`, `verifiedAt`, `status`                                                                                                                                                                             | Non-secret metadata in `studio.sqlite`. Encrypted key blobs live separately in `credentials.enc`, protected by Electron `safeStorage` (macOS Keychain / Windows DPAPI) (SD-12).                      |
| `products`        | `id`, `createdBy`, `name`, `productType`, `lock` JSON, `archived`, `revision`, `updatedAt`, `updatedBy`                                                                                                                                                        | Same lock shape as the enhancement: images with `key`, `sha256`, and `role` (`pack`, `label`, or `reference`), plus `sizeNote` and `notes`.                                                          |
| `characters`      | `id`, `createdBy`, `name`, `face`, `hair`, `wardrobe`, `archived`, `revision`, …                                                                                                                                                                               | Hair is appearance regardless of product type (FR-03).                                                                                                                                               |
| `styles`          | `id`, `createdBy`, `name`, `description`, `referenceImages`, `archived`, `revision`, …                                                                                                                                                                         | Many per profile (D-23).                                                                                                                                                                             |
| `patterns`        | `id`, `createdBy`, `hook`, `storyShape`, `visualStyle`, `productMoment`, `sourceUrl`, `status`, `revision`, …                                                                                                                                                  | Text and link only (NG6).                                                                                                                                                                            |
| `lessons`              | `id`, `createdBy`, `note`, `reason`, `sourceCommandIds`, `status`, `createdAt`, `revision`                                                                                                                                                                        | Explicit saves only (FR-43). Optional `sourceCommandIds` links back to regeneration commands used to compose the lesson.                                                                            |
| `regenerationCommands` | `id`, `jobId`, `ownerId`, `runId`, `targetType` (`script`, `slides`), `slideIndexes`, `reason`, `note`, `productId`, `characterId`, `styleId`, `lessonId`, `createdAt`                                                                                             | Stores every script send-back and slide regenerate command as raw history for composing lessons later (SD-18). Never loaded directly into prompts until explicitly composed into an active lesson.   |
| `recordRevisions`      | `recordType`, `recordId`, `revision`, `savedBy`, `savedAt`, `changes`                                                                                                                                                                                             | Written in the same transaction as the record update.                                                                                                                                                |
| `jobs`                 | Identity and state columns: `id`, `ownerId`, `format`, `state`, `version`, `idempotencyKey`, `acceptedAt`, `createdAt`, `updatedAt`. JSON: `brief`, `snapshot`, `billing`, `promptTemplateVersion`, `models`, `script`, `slides`, `runs`, `actions`, `output`.   | Same meaning as the enhancement job document. `script`, `slides[]`, and `output` carry per-component status, `retryCount` (0–3), and last error summary for UI visualization (SD-20). `billing.mode` is `operator` and `billing.operatorId` is this profile, so FR-47 can later switch only new jobs. `origin` on snapshot records is `own`. |
| `usageEvents`          | `jobId`, `ownerId`, `runId`, `step`, `provider`, `model`, `credentialFingerprint`, `inputTokens`, `outputTokens`, `images`, `providerRequestId`, `at`                                                                                                             | Evidence for M16. Stores no prompt text.                                                                                                                                                             |
| `errorLogs`            | `id`, `at`, `phase`, `component`, `jobId`, `runId`, `attempt`, `provider`, `errorCode`, `httpStatus`, `providerRequestId`, `message`, `detail`, `retryable`                                                                                                       | Captures every error across all phases (`startup`, `credential`, `catalog`, `brief`, `script`, `rewrite-prompts`, `render`, `file`, `update`, `ipc`, `renderer`) for debugging and tracing (SD-19). Sanitized of API keys and image bytes. |

Indexes: `jobs (ownerId, state, updatedAt)`, unique `jobs (ownerId, idempotencyKey)`, `recordRevisions (recordId, revision)`, `regenerationCommands (ownerId, createdAt)`, `regenerationCommands (ownerId, reason, createdAt)`, `usageEvents (ownerId, at)`, `errorLogs (at)`, `errorLogs (jobId, at)`, `errorLogs (phase, at)`.

### Folder layout

```
<userData>/                     Electron user-data folder, outside the install
  studio.sqlite                 profile, credential metadata, catalog rows, jobs, regeneration commands, error logs
  credentials.enc               API keys encrypted via Electron safeStorage (owner-only permissions)
  logs/studio-YYYY-MM-DD.jsonl  rotated structured runtime and error logs across all phases (sanitized)
  catalog/{recordType}/{recordId}/{sha256}.{ext}
  jobs/{jobId}/slides/{index}-v{version}.jpg
  output/carousels/2026/12/20261215-<jobShort>-<ascii-slug>/
    01.jpg … NN.jpg
    caption.md
    meta.json
```

- `catalog/…` is immutable and content-addressed. An edit writes a new file. Old files stay because snapshots may point at them (FR-06).
- `jobs/…/slides/` keeps every generated version while the operator keeps the job.
- `output/carousels/…` is the accepted piece. The relative path matches the enhancement’s GitHub layout (`carousels/yyyy/mm/…`), so a later upload does not rename files.

`meta.json` carries what FR-12 and M10 require: job ID, format, creator, accept time, product (ID, name, type, revision, creator), character, style, loaded patterns and lessons (each with creator and origin `own`), pattern note, source link, prompt template version, model IDs, image-generation count, and regenerate and drop reasons.

`job.output` records `store: local`, `status` (`pending`, `filed`, or `failed`), `path`, `filedAt`, and `error`. `repo` and `commitSha` stay empty until the enhancement files a copy.

### Job state machine

The states are the product definition’s states (D-27). The transitions are the same ones the enhancement specifies:

| From                                               | Event                                             | To                                |
| -------------------------------------------------- | ------------------------------------------------- | --------------------------------- |
| (new)                                              | Brief submitted, run started                      | Generating script                 |
| Generating script                                  | Script done, `scriptApproval` on                  | Awaiting script approval          |
| Generating script                                  | Script done, `scriptApproval` off                 | Generating slides                 |
| Awaiting script approval                           | Approve                                           | Generating slides                 |
| Awaiting script approval                           | Send back (reason, note)                          | Generating script                 |
| Generating slides                                  | All slides rendered                               | Needs review                      |
| Generating script, Generating slides, Regenerating | A step exhausted retries or a non-retryable error | Failed                            |
| Needs review                                       | Regenerate marked slides (reason)                 | Regenerating                      |
| Regenerating                                       | Marked slides rendered                            | Needs review                      |
| Failed                                             | Retry a failed script step                        | Generating script                 |
| Failed                                             | Retry failed slides                               | Generating slides or Regenerating |
| Needs review                                       | Accept                                            | Accepted                          |
| Any non-terminal                                   | Drop (reason)                                     | Dropped                           |

**Briefed** is the instant between save and run start. It is stored, and the UI shows it only if run start fails. Accepted and Dropped are terminal on this computer. They stay until the operator deletes the job. Deleting an accepted job removes the in-app row and the slide drafts. It does not remove the accepted folder. That folder is the durable copy in this phase (D-02).

Every state change is a conditional update on `(id, ownerId, version)`, so a double click returns a conflict and does not run the action twice.

### Retention

Phase 1 does not delete on a timer. D-26’s 30-day rule applies to the hosted copy in the enhancement, where a service would otherwise keep drafts for every signed-in account. Settings, the queue, the job page, and **Đầu ra** say the files are on this computer.

Database size is not a hosted-tier concern here. A local SQLite file of the initial-release working set is small relative to the image files beside it (**assumption**: the enhancement’s ~30 KB per job document still describes the JSON payload).

## 5. Interfaces, integrations, and failure handling

### Local API

The window calls the main process through the preload bridge. The operation names below are that bridge. There is no HTTP server and no port. Quitting the app stops the main process. The user-data folder stays on disk. Slide and catalog images are shown through an app protocol registered by the main process, and only for files inside the user-data folder.

| Operation                                              | Purpose                                                                                        | Rules                                                                                                                                                                                                                                       |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `me`                                                   | Profile, whether an output folder is set, and the local retention sentence.                    | The only identity is the profile row.                                                                                                                                                                                                       |
| `setCredential`, `credential`, `deleteCredential`      | Set, inspect, or remove this computer’s API key.                                               | Set verifies the key upstream and requires `safeStorage.isEncryptionAvailable()` before storing the encrypted blob in `credentials.enc` and non-secret metadata in SQLite. Read returns `configured`, `last4`, `verifiedAt`, `status` only. |
| `outputFolder`                                         | Report the `output/` path inside the user-data folder, and open it in the system file browser. | The operator does not pick an arbitrary folder. Accept is refused until that directory is writable.                                                                                                                                         |
| `records`, `createRecord`, `updateRecord`, `revisions` | List and edit this computer’s products, characters, styles, patterns, and lessons.             | `createdBy` comes from the profile, never the argument. `updateRecord` requires `expectedRevision` and writes `recordRevisions`. There is no `OTHER` filter in this phase.                                                                  |
| `createUpload`                                         | Save a catalog image into `catalog/`.                                                          | Type `png`, `jpeg`, or `webp`. Size limit proposal: 10 MB. The record is not saved until the file is on disk.                                                                                                                               |
| `submitJob`                                            | Submit a brief. Argument `idempotencyKey`.                                                     | Validates FR-05. Both keys and the output folder must be set. Resolves context, snapshots, starts `generate` in **Generating script**.                                                                                                      |
| `jobs`, `job`                                          | Queue, and one job with image addresses.                                                       | Addresses use the app protocol. The renderer does not receive a filesystem path to a key.                                                                                                                                                   |
| `approveScript`, `sendBackScript`                      | FR-08.                                                                                         | Approve starts `render` in **Generating slides**. Send-back needs `reason`, writes a `regenerationCommands` row (SD-18), and starts `script` in **Generating script**.                                                                      |
| `regenerateJob`                                        | FR-10. `slideIndexes`, `reason`, `note`, `expectedVersion`.                                    | Needs `reason`. Writes a `regenerationCommands` row in the same transaction so the command is kept for composing lessons later (SD-18).                                                                                                     |
| `regenerationCommands`                                 | List and filter stored regeneration commands (`reason`, `productId`, `characterId`, `styleId`, `uncomposedOnly`). | Feeds **Thư viện → Bài học** so the operator can compose lessons from past commands without auto-creating lessons (FR-43, SD-18).                                                                                                            |
| `acceptJob`                                            | FR-09, FR-17. Starts `file`.                                                                   | State must be Needs review. Output folder must be set.                                                                                                                                                                                      |
| `dropJob`                                              | `reason`, `note`.                                                                              | Needs `reason`.                                                                                                                                                                                                                             |
| `retryJob`, `retryOutput`                              | Re-run failed components (`component`: `script`, `rewrite-prompts`, specific `slideIndexes`, or `all-failed`), or retry the folder write. | Automatic retries are capped at 3 per component (SD-20); manual retry starts a fresh targeted run only for the selected failed component(s). A failed script retries as **Generating script**; failed slides retry as **Generating slides** or **Regenerating**. |
| `errorLogs`, `openLogsFolder`                          | Query logged errors (`jobId`, `phase`, `component`) and open `<userData>/logs/`.               | Exposes sanitized error traces from every phase for debugging and tracing (SD-19).                                                                                                                                                          |
| `output`                                               | Accepted pieces on this computer.                                                              | Read from jobs whose `output.status` is `filed`, plus the folder.                                                                                                                                                                           |
| `job-progress`                                         | App event with `jobId`, `state`, `updatedAt`.                                                  | The window refetches `job` when an event arrives. If the window reloads, it refetches the open queue.                                                                                                                                       |

Reason list (FR-14): `pack`, `face`, `hands`, `story`, `copyright`, `other`. `other` needs a note (proposal, same as the enhancement).

### Context resolution

`resolveBriefContext(profileId, brief)` is the enhancement function with the other-operator branch unused:

1. Product and character: the IDs the brief names. Each must exist on this computer and not be archived. Missing either one rejects the brief (FR-05).
2. Style: `brief.styleId` if given. Otherwise the profile’s `defaultStyleId`. If the profile has no style, the brief is rejected with “chọn hoặc tạo phong cách”.
3. Patterns: this profile’s `approved` patterns. Empty is allowed (D-04).
4. Lessons: this profile’s `active` lessons. Empty is allowed.
5. Each resolved record is copied into `job.snapshot` with `origin: own` and `createdBy`.

The function stays pure, given the records, so phase 1 tests cover the own-records path of AC-05, AC-11, and AC-12. The select-the-other path is an enhancement test.

### Pipeline runs

The run kinds match the enhancement, with local files instead of R2 and GitHub.

| Run kind     | Steps                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generate`   | Load the job in **Generating script** → `script` → stop in **Awaiting script approval** if script approval is on, otherwise set **Generating slides** → `render` over all slides → finalize |
| `script`     | **Generating script** → `script` with the send-back note → **Awaiting script approval**                                                                                                     |
| `render`     | **Generating slides** → `render` over all slides → finalize                                                                                                                                 |
| `regenerate` | `rewrite-prompts` for the marked slides → `render` those slides only → finalize                                                                                                             |
| `retry`      | Re-run only the selected failed component(s) with no successful checkpoint: `script`, `rewrite-prompts`, one or more failed `slideIndexes`, or all failed slides (SD-20)                       |
| `file`       | Read slides from the draft folder → write `meta.json`, `caption.md`, and the images into the accepted folder → `output.status = filed`                                                      |

**Script step.** Claude receives the versioned system prompt `prompts/carousel/script.vi.md` (the SOP carousel instruction: story, per-slide content and image, consistent character and style, a typical TikTok carousel; NG10, NFR-04, D-21), plus the topic, pattern note, source link as text, loaded patterns and lessons, and the product, character, and style with their lock images. The reply is structured JSON: `caption`, `slides[]` {`text`, `visual`, `imagePrompt`}. A technical guard rejects fewer than 2 or more than 20 slides as malformed (proposal, same as the enhancement). That guard is not a product slide count.

**Render step.** One OpenAI `images/edits` call per slide, using the slide `imagePrompt`, a fixed consistency suffix, and the reference images, within the 16-image limit recorded in the enhancement. The call requests JPEG output (proposal: compression 80). The bytes are written under `jobs/…/slides/` and the slide version is recorded before the next slide’s paid call is treated as committed. VAL-05 (anchor slide 1 as a reference for the others), OD-03 (on-slide Vietnamese text), and OD-04 (size and aspect) are unchanged and can be spiked on this local process.

**Credential resolution.** `resolveCredential(job, provider)` reads the encrypted blob from `credentials.enc` and decrypts it in main-process memory via `safeStorage.decryptString` for `job.billing.operatorId`, which is this profile. Each call writes a `usageEvents` row with the key fingerprint (M16).

**File step.** Copy the current slide images into the accepted folder and write `caption.md` and `meta.json`. If a retry finds the folder already complete for this job id, it marks `filed` and does not write a second copy.

On launch and on system wake (`powerMonitor` `resume`), the main process looks for runs whose state is still generating and resumes them from the last checkpoint. While at least one run is active, it holds Electron’s `powerSaveBlocker` (`prevent-app-suspension`) and releases it as soon as active runs finish or pause. On `powerMonitor` `suspend`, it stops dispatching new paid steps until wake. That launch-and-wake sweep replaces the enhancement’s scheduled maintenance function. There is no nightly off-machine backup.

### Failure handling

Every error across every phase (`startup`, `credential`, `catalog`, `brief`, `script`, `rewrite-prompts`, `render`, `file`, `update`, `ipc`, and unhandled `renderer` errors) is logged to both `errorLogs` (SQLite) and `<userData>/logs/studio-YYYY-MM-DD.jsonl` with timestamp, phase, component, job/run ID, attempt number, HTTP status, provider request ID, readable message, and sanitized detail/stack trace (never API keys or image bytes) (SD-19).

Automatic retries on every retryable step are strictly limited to **3 times** per component (`retryCount` 0–3) (SD-20). While retrying, the corresponding UI component displays its retry progress (`Thử lại x/3`). Once 3 retries are exhausted (or a non-retryable error occurs), automatic retrying stops and the failed component displays its error and a manual **Thử lại** button so the operator can retry that specific component later.

| Failure                                                                                       | Handling                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Provider 429 or 5xx, timeout, network                                                         | Step retry with exponential backoff and jitter, capped at **3 automatic retries** per component (`script`, `rewrite-prompts`, each individual slide `render`, `file`) (SD-20). Visualized as `Thử lại x/3` on that component; after 3/3 fails, stops for targeted manual retry. |
| Provider 401 or 403                                                                           | Non-retryable (no automatic retries). Logged to `errorLogs`, job **Failed** with “Khóa API Anthropic/OpenAI bị từ chối”, credential `status = invalid`. Manual retry is allowed on the failed component after the key is replaced. |
| Key decrypt fails (e.g., data folder copied to another computer) or `safeStorage` unavailable | Logged to `errorLogs`, marks credential `status = invalid`, blocks new briefs with the settings banner asking the operator to re-enter the key, and fails active runs with a readable key error. Never silently falls back to plaintext storage. |
| Provider safety or policy refusal on an image                                                 | Non-retryable for that prompt (no automatic retries). Logged to `errorLogs`; that slide card shows `failed` with the provider message, a manual **Thử lại slide này** button, or regenerate with a note.                   |
| Claude returns invalid JSON or an out-of-guard slide count                                    | Automatic repair calls with the validation error, counted within the same **3-retry limit** on the script/rewrite component, then marks that component `failed` for manual retry.                                          |
| Some slides fail, others succeed                                                              | Finished slides stay checkpointed and visible on the contact sheet; each failed slide card shows its failure state (`3/3`), error detail, and its own manual **Thử lại** button, alongside a job-level **Thử lại tất cả mục lỗi** action. Retry renders only failed slides (DG-6). |
| Forced sleep (lid close, manual Sleep, low battery)                                           | `powerMonitor` `suspend` halts new step dispatch; `resume` automatically resumes unfinished runs from the last checkpoint without restarting the app. Idle sleep is prevented while runs are active via `powerSaveBlocker`. |
| Process crash or quit                                                                         | The next launch resumes from the last checkpoint. A slide file and its version row are written before the step counts as done.                                                                                              |
| Duplicate submit or double click                                                              | `idempotencyKey` on submit. `expectedVersion` on actions. Step writes are conditional on `runId`.                                                                                                                           |
| Output folder write fails                                                                     | The job stays **Accepted**, `output.status = failed`, and the UI offers **Thử lưu lại**.                                                                                                                                    |
| Disk full                                                                                     | The step fails with a readable disk error. Finished steps stay finished.                                                                                                                                                    |
| Catalog upload fails                                                                          | The record is not saved until the file is on disk. The UI retries the upload.                                                                                                                                               |
| Release download fails, or the OS blocks an unsigned update                                   | The installed version keeps running. The user-data folder is unchanged. **Cài đặt** shows the error and can retry.                                                                                                          |

## 6. Security, privacy, permissions, and compliance

### Permissions (phase 1)

| Resource                                                          | This computer’s profile                          | Anyone else                                                                                                |
| ----------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Jobs, slides, actions, accepted folder                            | Read and every action                            | No route. The app does not listen on a network port, and the files are in this OS user’s user-data folder. |
| Products, characters, styles, patterns, lessons, revision history | Read, create, edit, archive                      | No route until the enhancement import.                                                                     |
| API keys                                                          | Set, replace, delete. The UI shows `last4` only. | Not stored on this computer.                                                                               |

The main process is the enforcement point. The window hides controls that the main process would reject.

### Controls

- **One app, no port** (SD-13): the renderer reaches the main process only through the preload bridge. The app does not open a TCP port. Two operators use two OS accounts or two computers. Each has its own user-data folder.
- **Window isolation**: `contextIsolation` is on, `nodeIntegration` is off, and the preload script exposes only the operations in section 5. Remote content is not loaded into the window.
- **API keys** (SD-12, FR-46): encrypted with Electron’s `safeStorage` (macOS Keychain / Windows DPAPI) and stored in `credentials.enc` (owner-only permissions) in the user-data folder, outside the installer. `studio.sqlite` holds only non-secret metadata (`last4`, fingerprint, verification status), so inspecting or copying `studio.sqlite` does not expose keys. The main process checks `safeStorage.isEncryptionAvailable()` and never silently falls back to plaintext. Keys are decrypted only in main-process memory when calling Anthropic and OpenAI, are never logged, and are never returned to the renderer except as `last4`. An app update leaves the user-data folder in place; consistent macOS code signing (OD-13) keeps Keychain access silent across updates. Because OS encryption protects keys at rest and across OS accounts but cannot isolate malware already running as the same logged-in OS user, operators are still advised to use dedicated project keys with spend limits in each provider console. The enhancement’s AES-256-GCM and SSM wrapping applies when a hosted database exists.
- **Updates** (SD-17): the app installs a release built for that system. Each release publishes the source of that version, and **Cài đặt** shows the version. The updater replaces the app files and does not copy the user-data folder into the release. Signing and notarization are OD-13.
- **Source links**: stored as text and never fetched (NG6). That also avoids the server requesting an arbitrary URL.
- **Provider terms**: model calls use the official APIs with this operator’s keys. The design does not automate the ChatGPT or Claude consumer apps.
- **Personal data**: the display name the operator typed, plus images they chose to store. Character face images stay on this computer. The enhancement is where D-25 makes catalog images visible to other signed-in operators. Phase 1 does not upload them.
- **Copyright and NG6**: no feature stores another brand’s frames.

## 7. Performance, reliability, accessibility, and observability

### Concurrency and latency (FR-11, NFR-02, D-22)

- Up to eight jobs run in this process. Starting the eighth does not cancel the first.
- Per-job render concurrency is capped at 4 (proposal, same as the enhancement).
- **Rate limit risk:** the enhancement records OpenAI’s Build tier at 20 images a minute for the GPT Image 2.5 models, and Launch at 150, as verified on 2026-12-14. Phase 1 does not re-check that page. On Build tier, eight jobs still finish because 429s back off, and each job takes longer. That meets D-22 as long as all eight reach a contact sheet. VAL-06 runs on this local process against the operator’s real key.
- **Memory (assumption):** slide bytes are written to disk per checkpoint and are not all held in memory. This has not been measured.
- **Sleep:** active runs prevent idle system sleep via `powerSaveBlocker` (`prevent-app-suspension`, allowing the display to dim and lock) and release the blocker when idle. Forced sleep pauses new step dispatch and auto-resumes on wake (`powerMonitor` `resume`); quit or crash resumes on the next launch (SD-11).

### Cost

This MVP does not create Cloudflare, AWS, Atlas, or R2 resources. GitHub Releases is the update feed for the installers, on the repository the app is already built from. Claude and OpenAI usage is paid by the operator’s own keys (FR-46) and is the cost `usageEvents` records. There is no durable-function or AppSync charge.

### Reliability

- One computer. If it is off or forced to sleep (for example, lid closed or manual Sleep), generation pauses until it wakes or the app starts again. Accepted files are ordinary files and survive a process restart.
- There is no off-machine backup in this phase. The operator can copy the data directory and the output folder; because `credentials.enc` is bound to this computer’s OS user via `safeStorage`, restoring on another computer requires re-entering API keys. The enhancement is the shared copy.
- Prompt template and model IDs are pinned per job. A rerun uses the same instructions unless the operator starts a new brief.

### Accessibility and usability

- Vietnamese UI by default, strings in a resource file, full Unicode in text fields (NFR-01).
- Contact sheet: keyboard-selectable slides, visible focus, slide text as alt text, WCAG AA contrast.
- The window is resizable, so the contact sheet remains usable when the window is narrow. The app does not serve other devices (SD-13).
- Drop and regenerate show the reason picker inline.

### Observability

- **Structured logs across all phases (SD-19):** rotated JSONL files in `<userData>/logs/studio-YYYY-MM-DD.jsonl` record lifecycle events (`profileId`, `phase`, `component`, `jobId`, `runId`, `attempt`, `provider`, `latencyMs`, `outcome`) and **every error** across all phases (`startup`, `credential`, `catalog`, `brief`, `script`, `rewrite-prompts`, `render`, `file`, `update`, `ipc`, and forwarded `renderer` errors). Errors are also indexed in `errorLogs` in `studio.sqlite` with `errorCode`, `httpStatus`, `providerRequestId`, `message`, and sanitized `detail`/stack trace. Logs never contain API keys, auth headers, or image bytes. **Cài đặt** includes a **Nhật ký lỗi** view and an action to open `<userData>/logs/` for debugging and tracing.
- The job page renders per-component retry progress/failures (`0/3`–`3/3` on script, prompt rewrite, individual slides, and output filing) alongside `runs[]`, `actions[]`, and matching `errorLogs` entries as a traceable timeline.
- No hosted alarm. A failed run and its failed components are visible on the queue and job screen.
- Product metrics from the local tables and the accepted folder:

| Metric     | Source                                                                             |
| ---------- | ---------------------------------------------------------------------------------- |
| M7         | The tested path has no paste step. Checked in AC-01.                               |
| M8, NFR-03 | Compare each `meta.json` product and character with `job.snapshot`.                |
| M10        | Accepted jobs with `output.status = filed`, over all accepts, on this computer.    |
| M11        | The API requires a reason. Counts by reason are local.                             |
| M14        | Sum of `slides[].versions` per accepted job.                                       |
| M15        | Snapshot origins are `own`. The select-the-other clause waits for the enhancement. |
| M16        | `usageEvents.credentialFingerprint` matches this computer’s key.                   |

## 8. Alternatives considered and trade-offs

| Alternative                                                            | Verdict                          | Reason                                                                                                                                                                                             |
| ---------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Electron app, one installer per system, SQLite in the user-data folder | Chosen (SD-10, SD-17)            | The operator installs one app for Windows or macOS. Node and the pipeline are inside it. A GitHub Release updates the app and leaves keys in place.                                                |
| Tauri, with a Rust core and the same React UI                          | Viable, deferred                 | Also one installer and no separate server. Deferred because this MVP keeps the pipeline in the Node that Electron already ships inside the app.                                                    |
| Docker Compose from a source checkout                                  | Superseded                       | This was the MVP start path earlier on 2026-12-15. It asked the operator to install Docker and update with `git pull`. The installer replaces that path. Docker remains available for development. |
| Hosted AppSync, Lambda, Atlas, R2, and GitHub output repos             | Separate option, deferred        | Centralized outputs and learning, in [`solution-design.md`](solution-design.md).                                                                                                                   |
| A website, or a page installed on its own                              | Rejected for this MVP            | The model calls, the long runs, and the output folder need the app process. A page cannot hold that and still keep keys off a server.                                                              |
| A separate Node server the operator installs beside the window         | Rejected as the operator path    | The operator would install two things. Electron’s main process is that runtime.                                                                                                                    |
| Studio data synced through Git                                         | Rejected                         | Releases update the app. Draft images and API keys stay in the user-data folder. The hosted design files accepted output to GitHub later.                                                          |
| JSON files instead of SQLite                                           | Rejected as the system of record | Conditional versions and concurrent job updates need transactions. Accepted output stays plain files.                                                                                              |
| GitHub Issues and Actions as the first studio                          | Rejected                         | Briefing and review would be issue forms. [`solution-design.md`](solution-design.md) keeps the free-minutes limit as a hosted fallback.                                                            |

Hosted alternatives (Step Functions, Cloudflare Workers, Supabase, and the others) stay evaluated in [`solution-design.md`](solution-design.md). This MVP does not reopen them.

## 9. Migration or compatibility considerations

- **Greenfield on each computer.** Trân’s computer and Trúc’s computer each install the app and start with an empty user-data folder. Each operator enters their own products, characters, and styles, and pastes their own API keys.
- **No hosted data exists yet.** Phase 1 does not import from AppSync or Atlas, because that stack is not built.
- **Enhancement import.** A later step reads `studio.sqlite` and the output folder (never `credentials.enc`). It creates the operator, catalog, patterns, lessons, `regenerationCommands`, jobs, and files in the hosted stores (`errorLogs` and `logs/` stay local diagnostics). `createdBy` stays the local profile id until that operator links a Google account; the import maps the profile to that account. Imported patterns and lessons become that operator’s records. They do not become the other operator’s defaults (D-16).
- **Output store.** Phase 1’s implementation is `LocalFolderStore`. The enhancement adds `GitHubRepoStore` and `R2Store` behind the same `OutputStore` interface. `job.output.store` records which one holds the piece.
- **SOP continuity (NG10, NFR-04).** The first prompt template is a structured version of the SOP carousel message. Changing it is a product change, recorded in `product-definition.md` before it ships. Each job stores `promptTemplateVersion` and `models`.
- **Personal library (assumption, OD-12).** Patterns and lessons saved in phase 1 are the records the enhancement’s shared learning store will show as this operator’s. Deferring even that personal library would leave phase 1 briefs with an empty pattern and lesson context, which D-04 already allows.

## 10. Open decisions and validation needs

### Design decisions (phase 1)

| ID    | Decision                                                                                                                                                                                                                                                                                                               | Consequence                                                                                                                                                                                                                                                                                        |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SD-10 | The MVP is one Electron app. Windows and macOS each get an installer. The main process is the local runtime. SQLite and files live in the user-data folder.                                                                                                                                                            | D-28, DG-1, DG-2. Revised the same day from Docker Compose to Electron.                                                                                                                                                                                                                            |
| SD-11 | Each paid step is committed to SQLite and disk before the next paid call. Active runs hold Electron’s `powerSaveBlocker` (`prevent-app-suspension`) and release it when idle; `powerMonitor` `suspend`/`resume` pauses new dispatch on forced sleep and auto-resumes on wake; app launch also resumes unfinished runs. | DG-6. Stepping away does not stop generation through idle sleep (screen can still lock). Forced sleep (lid close, manual Sleep) or quitting pauses generation until wake or next launch. An update restarts only after the current step is checkpointed.                                           |
| SD-12 | API keys are encrypted via Electron `safeStorage` (macOS Keychain / Windows DPAPI) into `credentials.enc` (owner-only permissions) in the user-data folder; `studio.sqlite` holds only `last4`, fingerprint, verification time, and status. Never falls back to plaintext and never returns secrets to the renderer.   | FR-46, DG-9. Keys stay outside the installer and survive updates (consistent macOS signing in OD-13 avoids Keychain prompts across updates). Copying the user-data folder to another computer requires re-entering keys. The hosted design adds AES-256-GCM and SSM when a hosted database exists. |
| SD-13 | The renderer talks to the main process through the preload bridge. The app opens no TCP port.                                                                                                                                                                                                                          | D-28. Other devices are not clients.                                                                                                                                                                                                                                                               |
| SD-14 | Accepted output uses the enhancement folder layout under `output/` in the user-data folder. This MVP does not file to GitHub.                                                                                                                                                                                          | DG-3, FR-12, DG-8.                                                                                                                                                                                                                                                                                 |
| SD-15 | This operator’s patterns and lessons are in this MVP. The shared learning store is the hosted design.                                                                                                                                                                                                                  | Assumption. OD-12 can reverse the personal half.                                                                                                                                                                                                                                                   |
| SD-16 | One profile per user-data folder. No Google sign-in.                                                                                                                                                                                                                                                                   | Defers D-25 to the hosted design.                                                                                                                                                                                                                                                                  |
| SD-17 | Updates come from a GitHub Release for this app. The updater replaces the app and leaves the user-data folder. Each release publishes the source of that version.                                                                                                                                                      | DG-9. **Cài đặt** shows the running version.                                                                                                                                                                                                                                                       |
| SD-18 | Every regeneration command (slide `regenerateJob` and script `sendBackScript`, with reason, note, target slides, and context) is stored in `regenerationCommands` in `studio.sqlite` for composing lessons later.                                                                                                      | Preserves FR-43 (commands never auto-create active lessons) while letting operators browse and filter past commands in **Thư viện → Bài học** to explicitly compose lessons.                                                                                                                       |
| SD-19 | Every error across all app and pipeline phases (`startup`, `credential`, `catalog`, `brief`, `script`, `rewrite-prompts`, `render`, `file`, `update`, `ipc`, `renderer`) is persisted to `errorLogs` (SQLite) and rotated JSONL files in `<userData>/logs/`, sanitized of keys and image bytes.                        | Enables full post-mortem debugging and tracing per job, component, or phase without exposing secrets (SD-12).                                                                                                                                                                                      |
| SD-20 | Automatic retries on every retryable step are strictly capped at 3 per component (`script`, `rewrite-prompts`, each slide `render`, `file`). Retry counts (`x/3`) and errors are visualized directly on the corresponding UI component with targeted manual retry.                                                     | Caps runaway spend and latency; operators see exactly which script or slide failed and can manually retry only that component without re-paying finished steps (DG-6, FR-15).                                                                                                                      |

SD-01 through SD-09 govern the hosted studio in [`solution-design.md`](solution-design.md) only.

### Open decisions that still affect phase 1

| ID    | Question                                                                                                                                                                                                                                              | Owner and next action                                                   | Blocks                                                                                                       |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| OD-01 | Is a per-operator Anthropic API key and OpenAI API key an acceptable reading of D-17? The local process cannot spend the ChatGPT or Claude subscriptions in C7.                                                                                       | Trân, Trúc, channel owner. Confirm before build starts. Raised as Q-13. | FR-07, FR-46                                                                                                 |
| OD-02 | Which OpenAI image model and quality level?                                                                                                                                                                                                           | VAL-04                                                                  | Image cost and consistency                                                                                   |
| OD-03 | Is on-slide Vietnamese text rendered by the image model, or overlaid by code?                                                                                                                                                                         | VAL-04. Operators decide on the evidence.                               | Render step, NG10                                                                                            |
| OD-04 | Slide size and aspect for a TikTok carousel (D-21).                                                                                                                                                                                                   | Operators, with VAL-04 output                                           | Render step                                                                                                  |
| OD-05 | Anchor slide 1 as a reference for the other slides?                                                                                                                                                                                                   | VAL-05                                                                  | Render step                                                                                                  |
| OD-07 | If this operator’s own patterns and lessons grow, is archiving enough, or is a token budget needed?                                                                                                                                                   | Product, after 4 weeks of local use                                     | Script prompt cost                                                                                           |
| OD-12 | Do personal patterns and lessons ship in phase 1, with only the shared store waiting? This document assumes yes (SD-15).                                                                                                                              | User, if the personal library should wait too.                          | Flow D and FR-18–FR-19, FR-43–FR-44 in the first build                                                       |
| OD-13 | Which signing certificate and notarization path will the first operator installers use? An unsigned build still runs after the OS warning, but on macOS an unsigned or changing signature also causes Keychain (`safeStorage`) prompts after updates. | Engineering, before the first install outside the authors’ machines.    | Quiet install, quiet update, and silent Keychain access across updates. The feature set does not wait on it. |

OD-06 (GitHub repo size), OD-08 (OpenAI org tier at studio volume), and OD-10 (Atlas size) block the enhancement, not the local build. OD-08 still affects how fast eight local jobs finish on a Build-tier key. It does not change the pass/fail of AC-06.

### Validation spikes (phase 1)

| ID     | What to prove                                                                                                                                                                                                                                                                            | Exit evidence                                                                                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VAL-03 | Claude returns the slide JSON reliably from the Vietnamese SOP template with lock images attached.                                                                                                                                                                                       | 20 fixture briefs, including a non-hair-care product (AC-10), with valid JSON on the first attempt or after one repair call.                                                                          |
| VAL-04 | Image quality on 3 real products and 3 real characters: pack and face consistency, Vietnamese text, latency, JPEG size.                                                                                                                                                                  | Contact sheets reviewed by Trân and Trúc. Informs OD-02, OD-03, OD-04.                                                                                                                                |
| VAL-05 | Anchor-slide reference versus independent slides.                                                                                                                                                                                                                                        | Side-by-side sets judged by the operators.                                                                                                                                                            |
| VAL-06 | AC-06 on this process and the operator’s real API key: eight jobs at once, all reaching a contact sheet, 429s absorbed.                                                                                                                                                                  | Run report with per-job duration and retry counts.                                                                                                                                                    |
| VAL-10 | Kill the process after the first slide file and its version row exist. Start it again. That slide is not requested again. Later slides finish.                                                                                                                                           | Log showing one paid image call for the finished slide across the restart.                                                                                                                            |
| VAL-11 | The packaged app opens its window, does not listen on a TCP port, stores no plaintext API key on disk, and does not expose secrets to the renderer.                                                                                                                                      | A port check while the app is open shows no listener; searching `studio.sqlite` and `credentials.enc` finds no plaintext key; a bridge call for the key returns `last4` only.                         |
| VAL-12 | A release update keeps local credentials decryptable and finished work intact.                                                                                                                                                                                                           | Save a key and finish one slide. Install the next release. The key’s `last4` is unchanged, `safeStorage` decrypts it cleanly, the user-data path is unchanged, and that slide is not requested again. |
| VAL-13 | The same release flow on Windows and on macOS.                                                                                                                                                                                                                                           | One installer per system. Each opens, saves a key, and takes a later release without moving the user-data folder.                                                                                     |
| VAL-14 | Power-save and wake behavior on Windows and macOS: an active run prevents idle sleep while the display sleeps; forced sleep (manual Sleep or lid close) pauses new dispatch and automatically resumes unfinished slides on wake without restarting the app or repeating finished slides. | Power assertion observed during an active run and released when idle; log showing automatic resume on wake with one paid call per finished slide.                                                     |
| VAL-15 | Retry cap, per-component manual retry UI, regeneration command history, and all-phase error logging: force repeated transient failures on one slide and on script generation, confirm automatic retry stops at 3/3 and surfaces a manual retry button on that exact component while completed slides stay intact; submit slide regenerate and script send-back commands and compose a lesson from them; confirm errors across phases appear in `errorLogs` and `<userData>/logs/` with no API keys. | Job UI shows `3/3` and targeted manual retry per component; `regenerationCommands` rows filter and pre-fill a saved lesson without auto-creating one; `errorLogs` and JSONL log contain sanitized traces for each induced error. |

VAL-01, VAL-02, VAL-07, VAL-08, and VAL-09 are enhancement spikes. They do not gate the local build.

### Technical risks (phase 1)

| ID    | Risk                                                                                                                                                        | Owner and mitigation                                                                                                                                                                                                                                   |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TR-1  | Image model consistency on pack and face is not good enough without a checker (P3).                                                                         | VAL-04 and VAL-05. Lessons and regenerate notes are the local levers. The checker stays Next.                                                                                                                                                          |
| TR-2  | The OpenAI rate tier slows eight concurrent jobs.                                                                                                           | VAL-06. Backoff. OD-08 changes speed, not the AC-06 outcome.                                                                                                                                                                                           |
| TR-7  | Forced sleep (lid close, manual Sleep, low battery) or quitting the app pauses generation.                                                                  | Idle sleep is mitigated by `powerSaveBlocker` (`prevent-app-suspension`) while runs are active. Forced sleep and quit remain accepted by D-28 and SD-11; wake (`powerMonitor` `resume`) and next launch resume without repeating a finished paid step. |
| TR-8  | The only copy is this disk.                                                                                                                                 | Accepted for phase 1. The operator can copy the folder. The enhancement is the shared copy.                                                                                                                                                            |
| TR-9  | Two computers diverge until import.                                                                                                                         | Accepted by D-28. Import keeps `createdBy` so records do not cross defaults by accident.                                                                                                                                                               |
| TR-10 | An unsigned installer warns on first open and on update, and on macOS triggers Keychain (`safeStorage`) prompts after an update when the signature changes. | OD-13. The current version keeps running if an update is blocked; signed releases with a stable certificate avoid repeat Keychain prompts.                                                                                                             |

Hosted risks TR-3 (Atlas size), TR-4 (GitHub repo size), TR-5 (four vendors), and TR-6 (durable functions) apply to the enhancement, not to this phase.

### Stage exit

Phase 1 exit is **not met**.

Met: the local carousel has a design path for FR-01–FR-17, FR-46, this operator’s own patterns and lessons, and NFR-01–NFR-04 and NFR-06. Interfaces, the local data, and the state machine are defined. The shared output store and the shared learning store stay designed in [`solution-design.md`](solution-design.md). Alternatives for this MVP are evaluated. Each MVP risk has a mitigation.

Unmet: OD-01 needs an operator answer before build. OD-12 stands only if personal patterns and lessons should leave this MVP. OD-13 stands before a quiet install. VAL-03, VAL-04, VAL-06, VAL-10, VAL-11, VAL-12, VAL-13, VAL-14, and VAL-15 have not run. OD-02 through OD-05 wait on VAL-04.

The enhancement’s own exit stays unmet as well. It does not block phase 1 once OD-01 is answered.

Next owner: Trân and Trúc for OD-01 and VAL-04 review. Engineering (unassigned) for the local spikes and OD-13. Delivery planning has no primary document yet. It should sequence this MVP only: Electron shell and user-data folder → profile and keys → library → brief and pipeline → contact sheet → local filing → release update on Windows and macOS. The hosted stack is not an MVP milestone.
