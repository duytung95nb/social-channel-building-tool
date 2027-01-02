# Solution design — static web app with AppSync

Source: [`hosted-enhancement.md`](../02-product-definition/hosted-enhancement.md) (hosted enhancement after the desktop MVP), with shared requirement IDs in [`product-definition.md`](../02-product-definition/product-definition.md) and evidence from [`IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md) and [`CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md).

**Wording alignment (2026-12-30):** Language in the banners below follows the product-definition wording review. Role name **operator** stays. This hosted design body still uses earlier wording in many places and is not the Phase 1 design of record.

**Stale for remake (D-36, 2026-12-27):** The desktop MVP includes carousel remake (FR-48, FR-49, FR-51–FR-53, SD-30 in [`mvp-local.md`](mvp-local.md)). This hosted design has not been updated for that path. Video remake stays Next.

**Stale for lesson context (D-37, 2026-12-27; revised by D-47, 2026-12-30):** Lessons are selected by default, each lesson names the generate-prompt phase or the generate-final-output phase, and each AI provider receives the selected lessons for its step (FR-43, FR-44, AC-27). The operator can add, update, and remove lessons they created (D-47, AC-30). This hosted design still stores no lesson step, still sends lessons only into the script step, and still has no lesson-remove path.

**Stale for style research (D-45, 2026-12-29; Q-21 places it in the MVP):** The desktop MVP includes visual-style research from downloaded posts the operator attaches (FR-54, FR-57–FR-61, AC-28, D-45). Each attached post stores its own style prompt (D-43). This hosted design has no style-research flow, post attach, stored post style prompt, or Q-22 brief selection. Phase 1 design of record is [`mvp-local.md`](mvp-local.md) Flow G and SD-35.

**Stale for operator adjustment (D-46–D-49, 2026-12-30):** The operator can add, remove, and update style-research criteria (D-46, FR-59, AC-29). Writing a style prompt from an input carousel fills the remake brief topic (D-48, FR-62, AC-31). Approval mode is the default run; automatic mode runs from the input post to a reviewable deliverable (D-49, FR-63, AC-32). This hosted design still uses an opt-in script-approval flag, default off (D-08 before D-49). Phase 1 design of record is [`mvp-local.md`](mvp-local.md) SD-36–SD-39.

**Stale for closed MVP product questions (D-50–D-55, 2026-12-30):** Default style-research criteria use the D-50 explanations. A finished carousel places the featured product and character on the slides the story assigns them to (D-51). Catalog products are packaged goods; the lock is pack shot, label, and size (D-52). A remake brief records no rights confirmation (D-53). The operator can provide remake source media from another social channel (D-54). One style-research run has no maximum post count (D-55). Q-11, Q-19, Q-20, and Q-25 are closed as product questions. This hosted design has not been rewritten for those decisions. Phase 1 design of record is [`mvp-local.md`](mvp-local.md) SD-40–SD-44.

**Stale for Phase 1 answers to OD-31, OD-32, and the failed-run half of OD-33 (2026-12-31):** The original-brief slide-count guard stays 2–20 (SD-45). Style-research dispatch follows the AI platform API limitation and sits outside the eight-job generation cap (SD-46). The operator can drop or retry a failed style-research run; drop needs confirmation and an optional reason (SD-47). This hosted design still treats 2–20 as a proposal and has no style-research dispatch or failed-run queue actions. Phase 1 design of record is [`mvp-local.md`](mvp-local.md) SD-45–SD-47.

Status: **draft**. This is the hosted enhancement after the [Electron MVP](mvp-local.md) (D-28). It covers the full initial release (FR-01–FR-19, FR-43–FR-46, NFR-01–NFR-09, AC-01–AC-14). Next and Later requirements only shape the stored data and extension points (section 9).

[D-30–D-34](../02-product-definition/product-definition.md#desktop-mvp-review) distinguish desktop sign-off from hosted acceptance. The enhancement must demonstrate the cross-operator portions of AC-02, AC-04, AC-05, AC-11, AC-12 and AC-14. The first-launch folder check is desktop-only; hosted filing still requires a linked private repository.

Revised 2026-12-15 to follow D-25, D-26, and D-27. The API is AWS AppSync (SD-02). Any Google account can sign in (SD-06). Generation is **Generating script**, then **Generating slides**. In-app jobs stay for 30 days after Accepted or Dropped, and the UI shows that date.

Labels used here:

- **Decision (SD-xx)**: a design choice this document makes. It can be revised without changing the product definition.
- **Proposal**: a recommended default that a validation spike (VAL-xx) has to confirm.
- **Verified**: a platform limit or price checked against vendor documentation on 2026-12-14. Limits change, and the vendor page is the authority.
- **Assumption**: a planning number, not measured.
- **Open decision (OD-xx)**: section 10.

## 1. Design goals and requirement mapping

### Design goals

| ID   | Goal                                                                                                                                                                      | Why                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| DG-1 | No always-on servers. Server code runs only when a request or a job arrives (serverless functions).                                                                       | User constraint for this design.                                                |
| DG-2 | Infrastructure stays inside free tiers at the initial-release volume. Cost at the proposed week target is estimated, not hidden (section 7).                              | User constraint. R2.                                                            |
| DG-3 | Finished output lands in a free platform the operators can open outside the app. Default: one private Git repository per operator.                                        | User constraint. FR-12, D-18.                                                   |
| DG-4 | Zero prompt pastes between tools for a carousel.                                                                                                                          | M7, P2.                                                                         |
| DG-5 | The submitting operator’s records are the default context. The other operator’s records are used only when selected. Jobs use the studio’s single Anthropic API key and single OpenAI API key entered manually at setup (D-29). | D-16, D-29, FR-45, FR-46.                                                       |
| DG-6 | A paid generation that finished is never paid for twice because of an infrastructure retry.                                                                               | FR-46 spends pay-as-you-go studio API budget. R2.                               |
| DG-7 | Vendor model IDs, prompt templates, and the output store are configuration or versioned files, not code paths.                                                            | Models retire (OpenAI shut down `gpt-image-1` on 2026-10-23, verified). NFR-04. |

### Architecture in one paragraph

A static single-page app (SPA), with a Vietnamese interface, is hosted on Cloudflare Pages. The browser calls an **AWS AppSync** GraphQL API with a Google ID token. AppSync checks that token and invokes a **Lambda resolver**, which holds authorization rules and talks to **MongoDB Atlas (free cluster)**. AppSync has no MongoDB data source, and the Atlas Data API is end of life, so the resolver is the adapter (verified). Generation runs in a separate **pipeline function**, a Lambda durable function that checkpoints each step. It calls the Anthropic API (script and slide prompts) and the OpenAI Image API (slides) with the studio’s single Anthropic API key and single OpenAI API key that each operator enters manually during setup (D-29). It writes images to a private **Cloudflare R2** bucket. On accept, it commits the slides and a `meta.json` file to the creating operator’s private **GitHub output repository**, which that operator links in settings. A scheduled **maintenance function** cleans up, backs up, and catches stuck runs. The pipeline reports progress by an IAM-only AppSync mutation, and the owner’s browser receives it on a subscription.

### Requirement mapping (initial release)

| Requirement                              | Design path                                                                                                                                                                            | Section |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| FR-01, NFR-05, M9, AC-05                 | Every job query is filtered by `ownerId` of the Google caller. Another operator’s job is not returned. Any Google account can sign in and is created on first use (D-25).         | 3, 6    |
| FR-02, FR-03, FR-04, D-23, D-52, AC-14   | `products`, `characters`, `styles` collections with `createdBy`. Product type is free text. A product is a packaged good; save requires pack shot, label, and size (D-52). Many styles per operator. Readable by both, writable by the creator.                       | 4, 6    |
| FR-05, D-31                              | A carousel requires a topic, product, character and one style. A new operator can create the style in the first brief; imported styles are available for selection. | 2, 5 |
| FR-06, NFR-03, D-51, AC-02               | On submit the API copies product, character, style, and the loaded patterns and lessons into `job.snapshot`. Lock images are content-addressed and never overwritten. The featured product and character appear on the slides the story assigns them to (D-51).                  | 4       |
| FR-07, NFR-04, NG10, D-21                | Pipeline `script` step (Claude, SOP carousel template, versioned) → `render` steps (OpenAI image edits with lock references). No fixed slide count.                                    | 5       |
| FR-08, D-08, D-27                        | `scriptApproval` flag. The job is **Generating script** until the script exists. Opt-in stops at **Awaiting script approval**. Approve, or a default brief with no stop, then shows **Generating slides**. | 2, 4    |
| FR-09, FR-10, AC-03                      | Contact sheet actions. Regenerate starts a run that rewrites only the marked slides’ prompts with the note and renders only those slides.                                              | 2, 5    |
| FR-11, NFR-02, D-22, AC-06               | Each run is an independent durable execution. No shared queue between jobs. Per-job render concurrency is capped. 429 responses back off and retry.                                    | 5, 7    |
| FR-12, FR-17, M10, D-18, AC-04           | Accept (owner only) → `file` run commits to the owner’s output repo with `meta.json`. `job.output.status` tracks filing.                                                               | 4, 5    |
| FR-13, NG6, NFR-06, AC-09                | Pattern note and source link are stored as text. The server never fetches the link. No “save frames” path exists.                                                                      | 5, 6    |
| FR-14, M11                               | API rejects regenerate, drop, and script send-back without a reason from the fixed list.                                                                                               | 5       |
| FR-15, AC-07                             | **Failed** state with per-step error. Retry re-runs only failed steps. Visible only to the owner.                                                                                      | 4, 5    |
| FR-16, NFR-09, D-07, D-12                | Optimistic `revision` per record and a `recordRevisions` log (who, when, which fields), readable by both operators. The creator alone can save.                                        | 4, 6    |
| FR-18, FR-19, FR-43, FR-44, AC-11, AC-12 | Context resolution: own active patterns and lessons, plus records selected on this brief. Selection is stored on the job only.                                                         | 5       |
| FR-45, M15, NG12                         | Pickers default to the “mine” tab, and the other operator’s tab is read-only selectable. Selection never changes `createdBy` or the default set.                                       | 2, 5    |
| FR-46, M16, NG13, D-29, AC-13            | Single studio Anthropic API key and single studio OpenAI API key, entered manually by each operator in Settings during setup (never bundled in source or SPA), stored encrypted per operator. `usageEvents` records `ownerId` and key fingerprint. | 5, 6    |
| NFR-01, AC-10                            | Vietnamese UI, Vietnamese prompt templates, UTF-8 throughout. Output paths use an ASCII slug.`                                                                                         | 2, 5    |
| NFR-07, NFR-08                           | Not claimed by this release (no checker).                                                                                                                                              | 9       |

## 2. End-to-end user flows

Screens, in Vietnamese by default: **Hàng đợi** (queue), **Brief mới** (new brief), **Job** (script and contact sheet), **Thư viện** (library: products, characters, styles, patterns, lessons), **Đầu ra** (output), **Cài đặt** (settings: API keys).

### Flow A: first run (settings)

1. The operator signs in with Google. Any Google account is accepted (D-25, SD-06). The first successful call creates that operator’s record from the token’s `sub`, email, and name.
2. If either API key is missing, the queue shows a banner, and **Brief mới** is disabled with a link to settings.
3. In settings the operator manually pastes the studio’s single Anthropic API key and single OpenAI API key (D-29; never bundled in the SPA or repo). The resolver verifies each with a cheap read call, stores it encrypted, and shows only the last four characters and the verification time.
4. Settings also asks the operator to link a private GitHub repository for accepted output. Accept stays unavailable until that link is saved. The same screen states the 30-day in-app retention rule (D-26).

### Flow B: brief a carousel and clear it (JTBD-1)

1. **Brief mới**: topic (free Vietnamese text), product picker, character picker, style picker, optional pattern note and source link, and a “duyệt kịch bản trước” (approve script first) toggle, off by default.
   - Each picker opens on **Của tôi** (mine). A second tab lists other operators’ records with a creator badge. Picking from it applies that record to this brief only (FR-45).
   - Style: with no saved styles, use **Tạo phong cách mới** in the first brief to save and apply one. Subsequent briefs can select it from the list or create another (D-23, D-31). Existing operators can reuse imported styles; explicit selection of another operator’s style still follows D-16.
   - Patterns and lessons: the operator’s own active records are listed as “sẽ được dùng” (will be loaded). The operator can add the other operator’s records to this brief (FR-19, FR-44). The operator can also archive their own record in the library to stop it loading by default (OD-07).
2. Submit. The API validates, resolves context, writes the job with its snapshot, and starts a `generate` run. The job appears in the queue as **Generating script** (Đang viết kịch bản). The operator can brief the next job right away (FR-11).
3. If script approval is on: when the script is ready the job moves to **Awaiting script approval** and shows the slide-by-slide script. **Duyệt** (approve) moves the job to **Generating slides** (Đang tạo slide) and starts a render run. **Gửi lại** (send back) needs a reason and an optional note, returns the job to **Generating script**, and regenerates the script. **Bỏ** (drop) needs a reason.
4. If script approval is off: when the script step finishes, the job moves straight to **Generating slides** and the same run renders the slides. There is no approval stop (D-27, FR-08).
5. Rendering finishes, and the job moves to **Needs review**. The operator manually reviews the ordered slides, on-slide text and caption. The automated visual checker remains Next (D-34).
6. The operator chooses one of:
   - **Chấp nhận** (accept). The job becomes **Accepted**, and filing shows “Đang lưu…” until the output commit lands, then “Đã lưu”, with a link to the file in GitHub.
   - Select one or more slides, then **Tạo lại** (regenerate). A reason is required and a correction note is optional. The job moves to **Regenerating**, then back to **Needs review**. Unmarked slides are unchanged.
   - **Bỏ** (drop), with a reason.
7. On failure the job shows **Failed**, the step that failed, a readable error, any slides already rendered, and **Thử lại** (retry) or **Bỏ** (drop). Retry of a failed script returns to **Generating script**. Retry of failed slides returns to **Generating slides**, or to **Regenerating** when the failed run was a regenerate.
8. While a job is still open, the job page states that the in-app copy is kept for 30 days after accept or drop. Once the job is Accepted or Dropped, the queue row and the job page show the removal date (D-26).

### Flow C: keep the catalog honest (JTBD-2, FR-16)

- The operator creates or edits their own packaged-good product (name, product type in their own words, pack shot, label, and size note; D-52), character (face, hair, wardrobe images and descriptions), or style (description, reference images). A product missing pack shot, label, or size does not save.
- Saving needs the current `revision`. If another tab saved first, the resolver returns a conflict error and the UI reloads the record.
- The other operator sees the record read-only, with creator and revision history (who, when, which fields). They have no edit control (NFR-09).
- Records are never hard-deleted. The creator can archive a record, which hides it from pickers. Existing snapshots keep it.

### Flow D: patterns and lessons (JTBD-3)

- **Mẫu đã duyệt** (approved pattern): hook, story shape, visual style, product moment, optional source link. No image upload exists (NG6).
- **Bài học** (lesson): note, reason (pack, face, hands, story, copyright, or other). It's always an explicit save. A send-back never creates one (FR-43).
- The contact sheet offers a **Lưu bài học** (save lesson) shortcut that pre-fills the reason from the action just taken. The operator still confirms the save.

### Flow E: output (D-18)

**Đầu ra** lists the operator’s own accepted pieces with filters (product, character, style, date). Each piece opens a preview, the `meta.json` fields, a download-zip action, and a link to the committed folder in that operator’s GitHub repo. The other operator has no route to it. Each row shows “Tệp trên GitHub được giữ. Bản xem trong ứng dụng hết hạn vào {ngày}.” **Cài đặt** shows the same 30-day rule before any job is terminal. A queue row within 7 days of removal emphasizes that date.

## 3. System context and component responsibilities

```mermaid
flowchart LR
  OP["Operator browser (SPA)"] -->|"static assets"| PAGES["Cloudflare Pages"]
  OP -->|"GraphQL + subscription (Google ID token)"| AS["AppSync GraphQL API"]
  OP -->|"presigned GET/PUT"| R2[("Cloudflare R2 (private)")]
  AS -->|"direct Lambda resolver"| API["Lambda: resolver"]
  API --> DB[("MongoDB Atlas free cluster")]
  API -->|"async invoke run"| PIPE["Lambda durable function: pipeline"]
  API --> SSM["SSM Parameter Store (secrets)"]
  PIPE --> DB
  PIPE --> R2
  PIPE -->|"manually entered studio key"| ANT["Anthropic Messages API"]
  PIPE -->|"manually entered studio key"| OAI["OpenAI Image API"]
  PIPE -->|"GitHub App token"| GH[("GitHub: output repo per operator")]
  PIPE -->|"IAM mutation"| AS
  SCHED["EventBridge Scheduler"] --> MAINT["Lambda: maintenance"]
  MAINT --> DB
  MAINT --> R2
  MAINT --> GH
```

| Component                             | Responsibility                                                                                                                                                                                                                                            | Notes                                                                                                                                                                                                                       |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SPA (Vite + React + TypeScript)       | Screens in section 2. Vietnamese strings by default. Subscribes to the caller’s job updates and refetches the job. Uploads catalog images directly to R2 using presigned URLs. Holds no secrets and no authorization logic beyond hiding controls. The Google client ID is public configuration. | Hosted on Cloudflare Pages: static requests free and unlimited; free plan has 500 builds a month and no non-commercial restriction in Cloudflare’s terms (verified).                                                        |
| AppSync GraphQL API                   | The API. Default authorization is OpenID Connect with Google. An additional IAM mode is used only by the pipeline’s progress mutation. Direct Lambda resolvers carry every query and mutation. Subscriptions push `jobId`, `state`, and `updatedAt` to the owning operator. | Query and mutation operations are $4 per million. Real-time updates are $2 per million. Connection-minutes are $0.08 per million. Data transfer uses EC2 rates. A 12-month allowance of 250,000 query or mutation operations, 250,000 real-time updates, and 600,000 connection-minutes expires after 12 months (verified 2026-12-15 on the AWS pricing page). VAL-09 checks whether this account still has that allowance. |
| Lambda `resolver`                     | Validation, authorization policy, context resolution, snapshot creation, presigned URLs, starting runs, reading output, and upserting the operator on first sign-in. One function keeps cold starts few. AppSync is the only caller.                         | Node.js on arm64, about 256 MB, 30 s timeout. Invoked by AppSync, not by a public function URL.                                                                                                                            |
| Lambda `pipeline` (durable)           | Executes runs: `generate`, `render`, `script`, `regenerate`, `retry`, `file`. Each paid call is a checkpointed step, so a crash or timeout resumes without repeating finished steps (DG-6). Renders slides with `context.map` and a `maxConcurrency` cap. | Durable functions support `step`, `map`, `parallel`, `wait`, and callbacks in the TypeScript SDK (verified). Durable operations cost $8 per million with no free tier. Compute uses the normal Lambda free tier (verified). |
| Lambda `maintenance`                  | Every 15 min: stuck-run sweeper. Nightly: Atlas backup export to R2, delete in-app jobs and slide drafts whose 30-day window has ended (D-26), output-repo size check.                                                                                    | EventBridge Scheduler free tier is 14M invocations a month (verified).                                                                                                                                                      |
| MongoDB Atlas free cluster            | System of record for operators, catalog, patterns, lessons, jobs, revisions, usage, encrypted credentials.                                                                                                                                                | 512 MB data plus indexes, 100 ops/s, 500 connections, 10 GB in and out per rolling 7 days. Backups only in private preview. Idle free clusters may be deactivated (verified).                                               |
| Cloudflare R2                         | Catalog lock images (permanent), slide drafts and versions (working set), backups.                                                                                                                                                                        | Free: 10 GB-month, 1M Class A and 10M Class B operations a month, free egress (verified). Standard storage only.                                                                                                            |
| GitHub output repos                   | One private repo per operator, linked in settings. Accepted carousels as files plus `meta.json`. This is the output folder grouped by operator (D-18). The 30-day rule does not delete these files.                                                       | GitHub recommends repos under 1 GB and strongly under 5 GB, and blocks files over 100 MiB. Git Data API commits blobs, a tree, and a commit, then moves the ref (verified). Size plan: OD-06.                               |
| Anthropic Messages API                | Script and slide prompts, prompt rewrites on regenerate. Called with the studio’s Anthropic API key manually entered by the operator at setup (D-29).                                                                                                    | Model ID is configuration. The method for structured output is chosen in VAL-03.                                                                                                                                            |
| OpenAI Image API (`/v1/images/edits`) | Slide images from the slide prompt plus reference images (product lock, character, style). Called with the studio’s OpenAI API key manually entered by the operator at setup (D-29).                                                                     | Accepts up to 16 reference images, `output_format` `jpeg` or `webp` with `output_compression`, returns base64 (verified). Current models include `gpt-image-2.5-flare` and `gpt-image-2.5-sunburst`. Choice is OD-02.       |
| SSM Parameter Store                   | Master encryption key, Mongo URI, GitHub App private key.                                                                                                                                                                                                 | Standard parameters with `SecureString`. Pricing not re-verified here. VAL-08 confirms $0 with the AWS-managed key. The Google client ID lives on the AppSync OpenID Connect config and in the SPA’s public config.          |

Region (proposal): AWS `ap-southeast-1` (Singapore) for AppSync and Lambda, an Atlas free cluster in the same AWS region if offered there (VAL-09), and an Asia-Pacific location hint for R2. The original operators work in Vietnam. Sign-in is open, so the region is a latency choice for that studio, not an account boundary.

### Why a durable function instead of queues (SD-03)

A carousel run makes one Claude call, then N image calls that each take tens of seconds to minutes. The SOP records 5–10 minutes per image including fixes (C8). The durable function keeps the whole run in one execution:

- Each finished image is checkpointed. If the invocation dies, the replay skips finished slides, so the operator is not charged again (DG-6).
- `context.map` with `maxConcurrency` renders slides in parallel inside one invocation. That bills one function’s memory, not one per slide.
- Step retries with backoff cover 429s and transient 5xx responses.

Human waits (script approval, review) happen **between** runs, not inside them, so no execution stays open for days. Each run is short, and `ExecutionTimeout` is about 2 h (proposal).

## 4. Data model and lifecycle

### Collections (MongoDB)

| Collection        | Key fields                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Notes                                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `operators`       | `_id`, `displayName`, `email`, `googleSub`, `outputRepo` (`owner/name`, empty until linked), `defaultStyleId`, `createdAt`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Created on first Google sign-in from the token `sub`. One document per Google account (D-25).                                                 |
| `credentials`     | `operatorId`, `provider` (`anthropic`, `openai`), `ciphertext`, `iv`, `keyVersion`, `last4`, `fingerprint` (HMAC of the key), `verifiedAt`, `status`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Separate from `operators`, so ordinary reads never load secrets. AES-256-GCM, with `operatorId + provider` as additional authenticated data. |
| `products`        | `_id`, `createdBy`, `name`, `productType` (free text), `lock` { `images[]` {`key`, `sha256`, `role`: `pack`, `label`, or `reference`}, `sizeNote`, `notes` }, `archived`, `revision`, `updatedAt`, `updatedBy`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Q-11 is closed by D-52: catalog products are packaged goods. Save requires pack shot, label, and size. `reference` remains optional.                                                                                          |
| `characters`      | `_id`, `createdBy`, `name`, `face` {`images[]`, `description`}, `hair` {`images[]`, `description`}, `wardrobe` {`images[]`, `description`}, `archived`, `revision`, …                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Hair is appearance regardless of product type (FR-03).                                                                                       |
| `styles`          | `_id`, `createdBy`, `name`, `description`, `referenceImages[]`, `archived`, `revision`, …                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Many per operator (D-23).                                                                                                                    |
| `patterns`        | `_id`, `createdBy`, `hook`, `storyShape`, `visualStyle`, `productMoment`, `sourceUrl?`, `status` (`approved` or `archived`), `revision`, …                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Text and link only (NG6).                                                                                                                    |
| `lessons`         | `_id`, `createdBy`, `note`, `reason` (enum), `status` (`active` or `archived`), `createdAt`, `revision`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Explicit saves only (FR-43).                                                                                                                 |
| `recordRevisions` | `recordType`, `recordId`, `revision`, `savedBy`, `savedAt`, `changes[]` {`field`, `before`, `after`}                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Written in the same transaction as the record update. Readable by both operators (NFR-09).                                                   |
| `jobs`            | `_id`, `ownerId`, `format` (`carousel`), `state`, `version`, `idempotencyKey`, `brief` {`topic`, `productId`, `characterId`, `styleId`, `selectedPatternIds[]`, `selectedLessonIds[]`, `patternNote?`, `sourceUrl?`, `scriptApproval`}, `snapshot` {`product`, `character`, `style`, `patterns[]`, `lessons[]`; each with `createdBy`, `revision`, `origin` (`own` or `selected`)}, `billing` {`mode`: `operator`, `operatorId`}, `promptTemplateVersion`, `models` {`script`, `image`}, `script` {`caption`, `slides[]`}, `slides[]` {`index`, `text`, `prompt`, `status`, `currentVersion`, `versions[]` {`v`, `imageKey`, `runId`, `note?`, `createdAt`}, `error?`}, `runs[]` {`runId`, `kind`, `status`, `startedAt`, `endedAt`, `heartbeatAt`, `error?`}, `actions[]` {`type`, `reason?`, `note?`, `slideIndexes?`, `at`}, `output` {`status`, `repo`, `path`, `commitSha`, `filedAt`, `error?`}, `acceptedAt`, `createdAt`, `updatedAt` | `billing` is fixed at creation, so FR-47 can later switch only new jobs. `slides[].versions` counts image generations (M14).                 |
| `usageEvents`     | `jobId`, `ownerId`, `runId`, `step`, `provider`, `model`, `credentialFingerprint`, `inputTokens`, `outputTokens`, `images`, `providerRequestId`, `at`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Evidence for M16 and AC-13, and input for FR-31 later. Stores no prompt text.                                                                |

Indexes: `jobs {ownerId, state, updatedAt}`, `jobs {ownerId, idempotencyKey}` unique, `{createdBy, archived}` on each record collection, `recordRevisions {recordId, revision}`, `usageEvents {ownerId, at}`.

### Object storage layout (R2)

- `catalog/{operatorId}/{recordType}/{recordId}/{sha256}.{ext}`: immutable and content-addressed. An edit uploads a new object. Old objects stay because snapshots may point at them (FR-06). No lifecycle rule touches `catalog/`.
- `jobs/{ownerId}/{jobId}/slides/{index}-v{version}.jpg`: every generated version is kept while the job is open and for 30 days after it is Accepted or Dropped (D-26).
- `backups/{yyyy-mm-dd}/{collection}.json.gz`: nightly export, retained 30 days.

The browser never gets bucket credentials. It receives presigned GET URLs (about 15 min) for images it may see, and presigned PUT URLs for catalog uploads, limited by content type (`png`, `jpeg`, `webp`) and size (proposal: 10 MB).

### Output layout (GitHub, per operator repo)

```
carousels/2026/12/20261214-<jobShort>-<ascii-slug>/
  01.jpg … NN.jpg
  caption.md
  meta.json
```

`meta.json` carries what FR-12 and M10 require: job ID, format, creator, accept time, product (ID, name, type, revision, creator), character, style, loaded patterns and lessons (each with creator and `own` or `selected` origin), pattern note, source link, prompt template version, model IDs, image-generation count, and regenerate and drop reasons. The commit author is the operator’s display name.

### Job state machine

D-27 splits the old **Generating** state into two phases the queue shows by name.

| From                       | Event                                             | To                                            |
| -------------------------- | ------------------------------------------------- | --------------------------------------------- |
| (new)                      | Brief submitted, run started                      | Generating script                             |
| Generating script          | Script done, `scriptApproval` on                  | Awaiting script approval                      |
| Generating script          | Script done, `scriptApproval` off                 | Generating slides                             |
| Awaiting script approval   | Approve                                           | Generating slides                             |
| Awaiting script approval   | Send back (reason, note): script regenerates      | Generating script                             |
| Generating slides          | All slides rendered                               | Needs review                                  |
| Generating script, Generating slides, Regenerating | A step exhausted retries or a non-retryable error | Failed                                        |
| Needs review               | Regenerate marked slides (reason)                 | Regenerating                                  |
| Regenerating               | Marked slides rendered                            | Needs review                                  |
| Failed                     | Retry a failed script step                        | Generating script                             |
| Failed                     | Retry failed slides                               | Generating slides or Regenerating (whichever failed) |
| Needs review               | Accept                                            | Accepted                                      |
| Any non-terminal           | Drop (reason)                                     | Dropped                                       |

**Generating script** (Đang viết kịch bản) covers the Claude script step before approval, and a send-back that rewrites the script. **Generating slides** (Đang tạo slide) covers image generation after the script is approved, or after the script step when the brief did not ask for approval. A default brief never waits between those two phases (FR-08).

**Briefed** from the product definition is the instant between save and run start. It is stored, but the UI shows it only if run start fails. Accepted and Dropped are terminal. The owner can read them for 30 days, and the UI shows the removal date (D-26). `output.status` (`pending`, `filed`, or `failed`) is a sub-state of Accepted. M10 counts `filed`.

Every state change is a conditional update on `{_id, ownerId, version}`, so double clicks and races return 409, never a double action.

### Lifecycle and retention

D-26 sets one operator-facing rule: an in-app job and its slide drafts stay for 30 days after the job is Accepted or Dropped, then the maintenance job deletes them. The UI says so before that date arrives.

| Data                          | Retention                                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| In-app job and its slide drafts | Kept 30 days after Accepted or Dropped, then deleted (D-26). For an accepted job the clock starts when `output.status = filed`, so a filing failure does not start the clock. The GitHub repo is the durable copy. |
| Catalog images                | Kept while any record or a job still inside the 30-day window references them.                                                                                     |
| Backups in R2                 | 30 days.                                                                                                                                                            |
| Durable execution history     | 1 day (the minimum), to keep durable storage near zero. This is infrastructure history. The operator-facing copy is the 30-day job above.                          |

The queue, the job page, **Đầu ra**, and **Cài đặt** all show the rule. Open jobs say “Sau khi chấp nhận hoặc bỏ, bản trong ứng dụng được giữ 30 ngày.” Terminal jobs name the calendar date. Output rows add that the GitHub file stays. A row inside 7 days of removal emphasizes the date.

Database size (assumption): about 30 KB per job document. A rolling 30 days is about 10 MB at the initial-release sketch (~80 carousels a week studio-wide) and about 200 MB at the proposed target (~1,600 a week). The free cluster’s 512 MB holds that working set plus catalog at the sketch. At the target, 200 MB of jobs plus catalog and indexes still needs a watch at 300 MB (OD-10). Open sign-in means this volume follows how many people generate, not a two-account cap.

## 5. Interfaces, integrations, and failure handling

### API (AppSync GraphQL)

The browser calls the AppSync endpoint directly. CORS allows the Pages origin. The caller sends the Google ID token. Sign-out drops that token in the browser. There is no session cookie and no Pages Function in front of the API.

AppSync authorization (verified against the AppSync authorization docs and Google’s OpenID discovery document, 2026-12-15):

- Default mode is `OPENID_CONNECT`. The issuer is `https://accounts.google.com`, which is the `iss` value Google’s discovery document returns. `clientId` is this app’s Google client ID, so AppSync accepts the token only when `aud` or `azp` matches.
- Additional mode is `AWS_IAM`, used only by `notifyJobProgress`. With more than one authorization mode enabled, AppSync checks the token issuer. A lone OpenID Connect mode skips that check (verified).
- The resolver upserts `operators` from `sub`, email, and name on the first call. Any valid Google token for this client is admitted (D-25).

| Operation | Purpose | Rules |
| --- | --- | --- |
| `me` | Current operator, including whether an output repo is linked and the retention rule text. | Identity comes from the token. |
| `setCredential`, `credential`, `deleteCredential` | Manually enter, inspect, or remove the studio’s Anthropic or OpenAI API key for this operator (D-29). | Set verifies the key upstream before storing. Read returns `configured`, `last4`, `verifiedAt` only. |
| `linkOutputRepo` | Save `owner/name` after the operator installs the GitHub App on that private repo. | The resolver checks the installation can write. Accept is refused until this succeeds. |
| `records(type, owner: ME \| OTHER)` | List products, characters, styles, patterns, or lessons. | Any signed-in operator can read. Archived hidden unless `includeArchived`. |
| `createRecord` | Create a record owned by the caller. | `createdBy` comes from the token, never the argument. |
| `updateRecord` | Edit with `expectedRevision`. | Forbidden when the caller is not `createdBy`. Conflict error on a stale revision. Writes `recordRevisions`. |
| `revisions` | Edit history. | Readable by any signed-in operator (NFR-09). |
| `createUpload` | Presigned PUT for a catalog image. | Caller must own the target record. Type and size limits. |
| `submitJob` | Submit a brief. Argument `idempotencyKey`. | Validates FR-05. Both API keys must be configured. Resolves context, snapshots, starts `generate` in **Generating script**. |
| `jobs`, `job` | Own queue, and one job with presigned slide URLs. | Always filtered by `ownerId`. A job owned by someone else is returned as not found. |
| `approveScript`, `sendBackScript` | FR-08. | Approve moves the job to **Generating slides** and starts `render`. Send-back needs `reason`, moves the job to **Generating script**, and starts `script`. |
| `regenerateJob` | FR-10. Arguments: `slideIndexes`, `reason`, `note`, `expectedVersion`. | Owner only. Needs `reason`. |
| `acceptJob` | FR-09, FR-17. Starts `file`. | Owner only. State must be Needs review. Output repo must be linked. |
| `dropJob` | Arguments: `reason`, `note`. | Owner only. Needs `reason`. |
| `retryJob`, `retryOutput` | Re-run failed steps, or re-try filing. | Owner only. A failed script retries as **Generating script**. Failed slides retry as **Generating slides** or **Regenerating**. |
| `output` | Own accepted pieces, with the in-app removal date on each row. | Owner only. |
| `notifyJobProgress` | Pipeline publishes `jobId`, `state`, `updatedAt`. | IAM only. Browsers cannot call it. |
| `onJobProgress(ownerId)` | Subscription for that operator’s jobs. | The resolver allows the subscription only when `ownerId` is the caller. The client refetches `job` when an event arrives. |

Reason list (FR-14): `pack`, `face`, `hands`, `story`, `copyright`, `other`. `other` needs a note (proposal).

Live updates use the AppSync subscription, not a poll. The event carries only identifiers and the new state. The client loads slides and presigned URLs with `job`. If the socket drops, the client reconnects and refetches the open queue. Assumption for the studio sketch: one open session per active operator. Connection-minutes and real-time updates are metered separately from queries (verified rates in section 3). Open sign-in means that meter follows how many people leave a session open.

### Context resolution (D-16), shared by API and tests

`resolveBriefContext(operatorId, brief)`:

1. Product and character: the IDs the brief names. Each must exist and not be archived, and may have any creator (FR-45). Missing either one rejects the brief (FR-05).
2. Style: use an active `brief.styleId` (any creator), including the result of inline creation (D-31). If omitted, use the operator’s active `defaultStyleId` when available. If no active style resolves, prompt “chọn hoặc tạo phong cách” (pick or create a style) before generation.
3. Patterns: all of the operator’s own `approved` patterns, plus `brief.selectedPatternIds` (other operator’s, approved only). Empty is allowed (D-04).
4. Lessons: all of the operator’s own `active` lessons, plus `brief.selectedLessonIds`. Empty is allowed.
5. Each resolved record is copied into `job.snapshot` with `origin` (`own` or `selected`) and `createdBy`. Nothing is written back to the selector’s defaults.

This one function carries AC-05, AC-11, AC-12, and M15. It is pure, given the records, so it is unit-tested with the exact AC fixtures.

### Pipeline runs

```mermaid
sequenceDiagram
  participant UI as SPA
  participant AS as AppSync
  participant API as Lambda resolver
  participant P as Lambda pipeline (durable)
  participant A as Anthropic
  participant O as OpenAI Images
  participant R as R2
  participant G as GitHub
  UI->>AS: submitJob (brief)
  AS->>API: resolver
  API->>API: resolve context, snapshot, state=Generating script
  API->>P: async invoke {runId, jobId, kind: generate}
  P->>A: step "script" (studio key)
  A-->>P: slides[] {text, prompt}, caption
  alt scriptApproval
    P->>P: Mongo state=Awaiting script approval
    P->>AS: IAM notifyJobProgress
  else
    P->>P: Mongo state=Generating slides
    P->>AS: IAM notifyJobProgress
    P->>O: map "render" (maxConcurrency) with lock refs
    O-->>P: base64 image per slide
    P->>R: put jobs/.../{i}-v1.jpg
    P->>P: Mongo state=Needs review
    P->>AS: IAM notifyJobProgress
  end
  UI->>AS: acceptJob
  AS->>API: resolver
  API->>P: async invoke {kind: file}
  P->>R: get slides
  P->>G: blobs, tree, commit, update ref
  P->>P: Mongo output.status=filed
  P->>AS: IAM notifyJobProgress
```

| Run kind     | Steps                                                                                                                      |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `generate`   | load job in **Generating script** → `script` → stop in **Awaiting script approval** if script approval is on, otherwise set **Generating slides** → `render` map over all slides → finalize |
| `script`     | state **Generating script** → `script` with the send-back note → state **Awaiting script approval**                        |
| `render`     | state **Generating slides** → `render` map over all slides → finalize                                                      |
| `regenerate` | `rewrite-prompts` (Claude: original prompts for marked slides plus note) → `render` map over marked slides only → finalize |
| `retry`      | Re-run whichever steps have no successful checkpoint in Mongo: script if missing, failed slides only                       |
| `file`       | read slides from R2 → build `meta.json` and `caption.md` → GitHub commit → `output.status = filed`                         |

**Script step.** Claude receives:

- A system prompt from `prompts/carousel/script.vi.md`, versioned in the repo. It is the SOP carousel instruction made explicit (NG10, NFR-04): tell a story about the topic, give each slide content and an image, keep the character and style consistent, and shape the result as a typical TikTok carousel (D-21).
- The user content: topic, pattern note, source link as text, the loaded patterns and lessons, the product (name, type, lock description, pack image), the character (descriptions and face image), and the style (description and reference image).
- An instruction to return structured JSON: `caption`, `slides[]` {`text`, `visual`, `imagePrompt`}.

A technical guard rejects fewer than 2 or more than 20 slides as malformed (proposal). This is not a product slide count.

**Render step.** One OpenAI `images/edits` call per slide. The inputs are the slide `imagePrompt`, a fixed consistency suffix from the template, and the reference images: product lock images, character face, and style references, all within the 16-image limit. The call requests `output_format=jpeg` with compression (proposal 80) to keep files small (verified parameters). The result is decoded and written to R2, then the slide version is recorded.

- Proposal VAL-05: render slide 1 first, then pass it as an extra reference to the other slides, to hold style and face across the set. Its cost is one serial image of latency.
- Image size and aspect: OD-04.
- On-slide Vietnamese text: OD-03.

**Credential resolution.** `resolveCredential(job, provider)` returns the studio API key manually configured by `job.billing.operatorId` (D-29; each operator manually enters the studio’s single Anthropic API key and single OpenAI API key at setup, stored encrypted in `credentials`). Each call writes a `usageEvents` row with `ownerId` and `credentialFingerprint` (M16, AC-13).

**File step.** It mints a GitHub App installation token for the repository that operator linked and creates blobs for the slides, `caption.md`, and `meta.json`. It then creates a tree on the current head, creates a commit, and updates `refs/heads/main`. On a ref conflict from a retried file of the same repo, it re-reads the head and retries.

### Failure handling

| Failure                                                   | Handling                                                                                                                                                                                                                     |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Provider 429 or 5xx, timeout, network                     | Step retry with exponential backoff and jitter. Proposal: 5 attempts over about 10 minutes for images and 4 for Claude. Then the slide or script is `failed`.                                                                |
| Provider 401 or 403 (bad or revoked key)                  | Non-retryable. Job Failed with “Khóa API Anthropic/OpenAI bị từ chối” (API key rejected). Credential `status = invalid`. A settings banner appears. Retry is allowed after the key is fixed.                                 |
| Provider safety or policy refusal on an image             | Non-retryable for that prompt. The slide is `failed` with the provider message. The operator can retry, or regenerate it with a note. Suggested reason: `copyright` or `other`.                                              |
| Claude returns invalid JSON or out-of-guard slide count   | One automatic repair call with the validation error, then fail.                                                                                                                                                              |
| Some slides fail, others succeed                          | The batch tolerates failures (`toleratedFailurePercentage: 100`). The job goes to Failed with finished slides visible. Retry renders only failed slides, and finished ones are never re-bought (DG-6).                       |
| Lambda invocation crashes or hits its timeout mid-run     | The durable replay resumes from the last checkpoint.                                                                                                                                                                         |
| Run never reports (execution timeout, lost invoke)        | The maintenance sweeper marks runs with no heartbeat for 30 min past `ExecutionTimeout` as failed, and the job goes to Failed with “Hết thời gian xử lý” (timed out). The exact execution-status API is confirmed in VAL-01. |
| Duplicate submit or double click                          | `Idempotency-Key` on submit. `expectedVersion` on actions. The run ID is used as the invoke idempotency token (option confirmed in VAL-01). Step writes are conditional on `runId`.                                          |
| GitHub filing fails                                       | The job stays Accepted, `output.status = failed` with the error, and the UI shows **Thử lưu lại** (retry filing). Slides stay in R2 until filed.                                                                             |
| Atlas throttled (100 ops/s) or deactivated after idleness | The resolver returns an unavailable error, and the SPA backs off. Daily app traffic keeps the cluster active. The nightly backup allows restore to a new cluster.                                                                 |
| R2 upload from browser fails                              | The record is not saved until the image key is confirmed with a `HEAD` request. The UI retries the upload.                                                                                                                   |

## 6. Security, privacy, permissions, and compliance

### Permissions matrix (initial release)

| Resource                                   | Creator or owner                      | Other operator                                   |
| ------------------------------------------ | ------------------------------------- | ------------------------------------------------ |
| Job (any state), its slides, its actions   | Read and every action                 | None. The job is not returned (FR-01)            |
| Output piece and output repo               | Read (app and GitHub)                 | None (D-18). No GitHub access to that repo       |
| Product, character, style, pattern, lesson | Read, create, edit, archive           | Read, and select onto own brief (FR-45). No edit |
| Record revision history                    | Read                                  | Read (NFR-09)                                    |
| API credentials                            | Set, replace, delete. Never read back | None                                             |

All checks live in one policy module in the API. The UI hides controls, but the API is the enforcement point.

### Controls

- **Authentication** (SD-06): Google sign-in through AppSync OpenID Connect. Any Google account whose token audience matches this app’s client ID is admitted, and the first call creates the operator (D-25). The browser holds the Google ID token and refreshes it before `exp`. Mutations are GraphQL requests with that token, so a cross-site form cannot call them.
- **API keys** (FR-46, D-29): the studio uses one single Anthropic API key and one single OpenAI API key, entered manually by each operator during first-run setup (never hardcoded in the SPA or repo). Each stored copy is encrypted with AES-256-GCM using a master key from SSM `SecureString`, with `operatorId + provider` as additional authenticated data. Keys are decrypted only inside the pipeline (and the resolver’s verify call), never logged, and never returned. Because the keys are shared across operators, the studio should use dedicated project keys with spend limits in each provider console.
- **Resolver entry**: AppSync is the only public API. The resolver Lambda has no public URL. The pipeline’s IAM role can call `notifyJobProgress` and nothing else on the API.
- **Atlas network** (SD-08): Lambda without a NAT gateway has no fixed egress IP, so the access list is `0.0.0.0/0`. Mitigations: a long random password, TLS, a database user with `readWrite` on one database only, and rotation in SSM. A private endpoint or NAT would add cost. This is an accepted risk for an app any Google account can open. The resolver still enforces ownership. Revisit with OD-10.
- **R2**: private bucket, short-lived presigned URLs, CORS limited to the app origin, upload type and size limits.
- **GitHub**: a GitHub App whose private key is in SSM. Each operator installs it on their own private output repo and saves that repo in settings. The installation token is minted for that repo. Each operator has read access to their own repo only.
- **Copyright and NG6**: no feature stores another brand’s frames. Source links are stored as text and never fetched (this also removes server-side request forgery risk). Operators can still upload any image as a product lock. That is a policy matter for the operators, and FR-27 (Next) adds checks.
- **Provider terms**: all model calls use official pay-as-you-go APIs with the studio’s single Anthropic API key and single OpenAI API key entered manually at setup (D-29). The design does not automate the ChatGPT or Claude consumer apps.
- **Personal data**: name, email, and Google subject of each person who signs in. Character face images may be real people, and every other signed-in operator can view them (D-16, D-25). Consent for those images stays with the operator who uploaded them.
- **Backups**: the free cluster has no general backup feature (verified), so a nightly JSON export goes to R2.

## 7. Performance, reliability, accessibility, and observability

### Concurrency and latency (FR-11, NFR-02, D-22)

- Each job’s run is its own durable execution, so jobs never wait behind each other in an application queue.
- Per-job render concurrency is capped at 4 (proposal). Eight jobs for one operator means at most about 32 image requests in flight on that operator’s OpenAI key.
- **Rate limit risk:** OpenAI’s Build tier allows 20 images a minute for GPT Image 2.5 models. Launch (reached after $100 of cumulative credit purchases) allows 150 (verified). On Build tier, eight concurrent jobs still finish, because 429s back off and retry, but each job takes longer. The product accepts ordinary platform latency (C8), so this meets D-22 as long as all eight reach a contact sheet. VAL-06 runs AC-06 on the operators’ real accounts.
- **Lambda concurrency:** about one invocation per running job. New AWS accounts start with reduced concurrency quotas that AWS raises with usage (verified). VAL-09 checks the account quota is at least 20 before go-live.
- **Function settings (proposal):** `pipeline` gets 512 MB on arm64 with a 15 min invocation timeout. `resolver` gets 256 MB with 30 s.

### Cost estimate (assumptions, not commitments)

Inputs: about 8 slides per carousel (discovery timing sketch, not a product count), about 30% of slides regenerated, about 0.4 MB per JPEG slide, and a pipeline run of about 6 min of wall time at 512 MB. Waiting on HTTP is billed duration in Lambda. Volume: ~350 carousels a month at the initial-release sketch, ~6,900 at the proposed target.

| Item                       | Initial release (~350/month)                                     | Proposed target (~6,900/month)                                   |
| -------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| Lambda compute             | ~63k GB-s, inside 400k free                                      | ~1.24M GB-s, so ~0.84M billable ≈ $11–14 (arm64 to x86 rate)     |
| Lambda requests            | ≪ 1M free. One resolver call per action, plus the pipeline.     | ≪ 1M free. Subscriptions replace the old poll.                  |
| Durable operations         | ~7k ops ≈ $0.06                                                  | ~140k ops ≈ $1.10                                                |
| AppSync                    | About 14k query or mutation operations and a few thousand real-time updates (assumption: ~40 operations and ~10 updates per carousel). Inside the 12-month allowance if this account still has it. At the published rates after that, under $1. One open session is about 11k connection-minutes a month per person. | About 280k query or mutation operations, about $1 at $4 per million if the allowance has expired. Connection-minutes follow how many people leave the app open. |
| R2 working set             | ~1.5 GB, inside 10 GB free                                       | ~29 GB a month with 30-day cleanup ≈ $0.40–0.60                  |
| Atlas                      | Free cluster. A rolling 30 days of jobs (D-26).                  | Free cluster while the 30-day working set plus catalog stays under 512 MB. Otherwise a paid tier (OD-10). |
| GitHub output repos        | $0. ~3 MB per carousel fills 1 GB in ~7 weeks per operator       | $0, but repo size forces rotation or R2 output (OD-06)           |
| Cloudflare Pages           | $0. Static hosting only.                                         | $0                                                               |
| Claude and OpenAI usage    | Pay-as-you-go via the studio’s single Anthropic API key and single OpenAI API key, entered manually at setup (FR-46, D-29). Not infrastructure. | Same. This is the dominant cost and is tracked by `usageEvents` (`ownerId` + key fingerprint). |

**AWS account constraint (verified):** a new AWS account on the Free plan closes after 6 months, or when its credits run out, unless upgraded to the Paid plan. Always-free allowances such as Lambda and EventBridge Scheduler continue on the Paid plan. Upgrade before go-live and set an AWS Budgets alert at $1 (SD-09).

### Reliability

- No single long-lived process. Each of the four platforms (Cloudflare, AWS, Atlas, GitHub) degrades only its own part. A GitHub outage delays filing but not review. An R2 outage blocks rendering and previews.
- Nightly backup of Atlas to R2. The restore procedure is documented in the delivery plan.
- Prompt template and model IDs are pinned per job (`promptTemplateVersion`, `models`). A rerun therefore uses the same instructions unless the operator starts a new brief.

### Accessibility and usability

- Vietnamese UI by default, with strings in a resource file. Full Unicode in all text fields (NFR-01).
- Contact sheet: keyboard-selectable slides (space toggles a slide for regeneration), visible focus, slide text as alt text, WCAG AA contrast.
- Responsive layout, so review works on a tablet or phone browser.
- Every destructive action (drop, regenerate) shows the required reason picker inline. No modal stacks.

### Observability

- Structured JSON logs from every function with `operatorId`, `jobId`, `runId`, `step`, `provider`, `latencyMs`, `outcome`. No prompts, keys, or image data. CloudWatch retention 14 days (proposal).
- Job timeline: `runs[]` and `actions[]` render as a timeline on the job page, so the owner sees what happened without logs.
- Alerts: an alarm on failed runs, `output.status = failed`, and sweeper actions notifies the maintainer by email (mechanism chosen in delivery planning).
- Product metrics, derived from Mongo and GitHub:
  | Metric | Source |
  | ------------- | ---------------------------------------------------------------------------------------------- |
  | M7 | By construction: the tested path has no paste step. Checked in AC-01. |
  | M8, NFR-03 | A script compares each `meta.json` product and character with `job.snapshot`. |
  | M10 | Accepted jobs with `output.status = filed`, divided by all accepts. |
  | M11 | API validation makes the reason mandatory. Report counts by reason. |
  | M14 | Sum of `slides[].versions` per accepted job. |
  | M15 | Snapshot `origin` flags per job. |
  | M16, AC-13 | `usageEvents` records `ownerId` and `credentialFingerprint` for the manually entered studio API key (no keys bundled in SPA/repo; D-29). |

## 8. Alternatives considered and trade-offs

| Alternative                                                                    | Verdict             | Reason                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------ | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Git-native studio (GitHub Issues as queue, Actions as worker, repo as catalog) | Rejected as primary | Zero infrastructure, but the operators would brief and review through issue forms and slash commands. The free Actions minutes (2,000 a month per private-repo owner) cap volume. Kept as a fallback if serverless setup is blocked.                                        |
| Local-first desktop app with Git sync                                          | Rejected            | Generation stops when a laptop sleeps. Updates would have to be shipped to every operator’s machine. Cost and send-back views would be hard to centralize later (FR-31, FR-32).                                                                                               |
| SQS queues with Lambda workers instead of a durable function                   | Rejected            | Works, but needs fan-out and fan-in glue in Mongo and a dead-letter path per step. Idle event-source polling also spends SQS requests continuously. The durable function gives checkpointed steps, `map` concurrency, and no double paid calls with less code.              |
| AWS Step Functions                                                             | Rejected            | Workflows are written in a JSON state language, and state transitions are billed separately. The pipeline is mostly our own code, which durable functions express directly.                                                                                                 |
| Cloudflare Workers plus Workflows for the backend (single vendor with R2)      | Deferred            | Attractive single platform. But Workers Free allows 10 ms of CPU per invocation (verified), which is tight for decoding base64 images, and the Paid plan starts at $5 a month. MongoDB driver support on Workers was not verified. Revisit if the AWS account is a blocker. |
| Supabase (Postgres, auth, row-level security, storage) instead of Atlas        | Viable alternative  | Row-level security could enforce creator-only edits in the database. The user asked for MongoDB, and document snapshots fit the job model well. Revisit if the 512 MB limit or Atlas’s retired Data API becomes painful.                                                    |
| Vercel or Netlify functions                                                    | Rejected            | Vercel’s free Hobby plan is for personal, non-commercial use (not re-verified here), and this is a commercial channel. Run lengths exceed their synchronous limits.                                                                                                         |
| Store images in Atlas (GridFS) or in Git for drafts                            | Rejected            | 512 MB is far too small for images. Drafts and regenerations would bloat Git history permanently. Git holds only accepted output.                                                                                                                                           |
| Lambda function URL plus a same-origin proxy                           | Superseded          | This was the API until 2026-12-15. It fit a cookie session in front of one router function. AppSync is the API now, so Google OpenID Connect and subscriptions are the platform’s, and the Lambda resolver stays the Mongo adapter.                                                                 |
| A custom WebSocket service for live job updates                               | Rejected            | AppSync subscriptions are the live channel (SD-02). A second connection service would duplicate that.                                                                                                                                                                      |
| Browser talks to Atlas directly                                                | Not possible        | The Atlas Data API reached end of life on 2025-09-30 (verified). A server-side function must hold the database credentials.                                                                                                                                                 |

## 9. Migration or compatibility considerations

- **New operator.** The first Google sign-in creates the operator (D-25). A new operator enters products, characters, and styles through the library, uploads existing pack shots and face references once, and links a private GitHub repo in settings before the first accept. Operators arriving from the [desktop MVP](mvp-local.md#9-migration-or-compatibility-considerations) may already have local data; see [OD-24–OD-26](#open-decisions).
- **SOP continuity (NG10, NFR-04).** The first prompt template is a faithful structured version of the SOP carousel message. Changing a template is a product change and is recorded in `product-definition.md` (MVP) or the matching phase document before it ships. Templates are versioned files, and each job records the version it used.
- **Model retirement.** Model IDs are configuration, pinned to dated snapshots where the provider offers them. A model change is tested on fixture briefs before the config switch.
- **Output store switch (OD-06).** Filing goes through an `OutputStore` interface with two implementations, `GitHubRepoStore` (default) and `R2Store` (`output/{operatorId}/…`). Repo rotation or a move to R2 is a configuration change. `job.output` records which store holds each piece.
- **Forward compatibility with Next and Later:**
  | Future requirement | What this design already provides |
  | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Video (FR-20–FR-25) | `jobs.format` and run kinds are open. Beats and shots become a `shots[]` array beside `slides[]`. Long video waits fit durable `wait` and condition polling without compute charges. Whether Higgsfield offers a server-side API is **unverified** and must be checked before video design. Video files go to `R2Store` or Git LFS, not plain Git. |
  | Checker (FR-26–FR-28) | A `check` step can follow `render` in the same run. `slides[].checks[]` and a `needsAttention` flag are reserved. |
  | Cost per piece (FR-31) | `usageEvents` already captures tokens, images, model, and charged key per job. |
  | Send-back view (FR-32) | `actions[]` with mandatory reasons. |
  | Slate (FR-29, FR-30) | `meta.json` and `jobs` keep the pattern fields, product, character, and format. A batch brief creates N jobs through the same endpoint. |
  | TikTok posting (FR-40) | Output pieces are addressable files. TikTok’s posting API access and review process are unverified and belong to that phase’s design. |
  | Shared studio (FR-42) | Only the policy module changes. `ownerId` and `createdBy` stay as audit fields. |
  | Server-managed key provisioning (FR-47) | `job.billing` is fixed at creation, and `resolveCredential` is the single switch point if the studio later moves from manually entered shared keys (D-29) to admin-provisioned SSM keys. |

## 10. Open decisions and validation needs

### Design decisions

| ID    | Decision                                                                                                                                           | Consequence                                                                          |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| SD-01 | Static SPA on Cloudflare Pages. No always-on server.                                                                                               | DG-1. Live job updates are AppSync subscriptions.                                    |
| SD-02 | AWS AppSync is the API. A Lambda resolver is the Mongo adapter. The pipeline and maintenance functions stay Lambda. MongoDB Atlas free cluster is the system of record. Revised 2026-12-15. The earlier choice was a Lambda function URL behind a Pages proxy. | Atlas access list is open to `0.0.0.0/0` with credentials (SD-08). The resolver has no public URL. |
| SD-03 | The pipeline is a Lambda durable function. Human waits happen between runs, not inside them.                                                       | DG-6. Small durable-operation charges with no free tier.                             |
| SD-04 | Images live in private R2. Accepted pieces are filed to one private GitHub repo per operator through the `OutputStore` interface.                  | DG-3, D-18. Repo size managed by OD-06.                                              |
| SD-05 | Single studio Anthropic API key and single studio OpenAI API key (pay-as-you-go official APIs), entered manually by each operator during setup, encrypted in `credentials`, and resolved by `job.billing.operatorId` (revised 2026-12-15 under D-29, resolving OD-01). | FR-46, D-29. No key is hardcoded in the SPA or repo; `usageEvents` attributes spend by `ownerId`. |
| SD-06 | Google sign-in through AppSync OpenID Connect. Any Google account for this app’s client ID. The operator record is created on the first call. Revised 2026-12-15. The earlier choice was a two-account allowlist and a session cookie. | D-25, NFR-05. GitHub is only the output repo that operator links.                    |
| SD-07 | One policy module and one context-resolution function enforce FR-01, FR-16, FR-19, FR-44, FR-45. Both are unit-tested against AC-05, AC-11, AC-12. | Single place to change for FR-42.                                                    |
| SD-08 | Atlas network access open with strong credentials, no NAT.                                                                                         | Accepted risk for an app any Google account can open. The resolver enforces ownership. Revisit with OD-10. |
| SD-09 | The AWS account is upgraded to the Paid plan before go-live, with a $1 budget alert.                                                               | Avoids automatic account closure after 6 months. Always-free allowances still apply. |

### Open decisions

| ID    | Question                                                                                                                                                                                                                                                                                                                    | Owner and next action                                   | Blocks                         |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------ |
| OD-06 | When an output repo nears 1 GB: rotate repos per quarter (`…-2027q1`), or switch filing to R2 and keep Git for `meta.json` only?                                                                                                                                                                                            | Operators. Decide before the first repo reaches 800 MB. | FR-12 at volume                |
| OD-08 | Will the studio’s shared OpenAI organization (D-29) be at Launch tier (150 images a minute) before AC-06, or accept slower runs on Build tier (20 a minute)?                                                                                                                                                                | Operators, VAL-06                                       | AC-06 timing, not pass or fail |
| OD-10 | At the proposed target, D-26 already deletes in-app jobs after 30 days. When the database reaches 300 MB, move Atlas to a paid tier, which also enables a private network path?                                                                                                                                                               | Revisit when the database reaches 300 MB                | Next scope                     |

**Questions raised by the desktop MVP review.** These gate the enhancement, not the local build.

- **OD-24 — Import mapping (D-28, SD-04, SD-05).** How does a repeat import map local profile IDs to the Google operator without duplicating records or changing authorship? The hosted schema uses `billing.mode = operator` and two model fields; the MVP uses `studio-manual`, per-step models and quality, pin ranks and `regenerationCommands`. Engineering: document the mapping and round-trip a fixture twice, including an accepted folder whose local job was deleted. Local credentials and diagnostic logs stay excluded.
- **OD-25 — Visibility on import (D-16, D-25, FR-01).** How will operators review which previously local records, including face images, become visible to every signed-in account? Which lesson provenance fields must stay private with the source job and its correction notes? Trân and Trúc: confirm the import preview and permissions before migration; Engineering: test with a second account.
- **OD-26 — Retention on import (D-26, FR-12).** For an already accepted or dropped local job older than 30 days, what is imported and which date drives removal? D-26 uses acceptance or drop; §4 starts the accepted clock at successful filing. Product and Engineering: agree on the date shown for late filing and old imports, and test that the durable output survives cleanup.
- **OD-27 — Shared context (D-16, AC-11, AC-12).** §5 still says “all” own records while OD-07 adopts the bounded set from SD-24. How do explicitly selected records compete with pinned defaults if the combined budget is full? Engineering: extend the [local overflow case, OD-18](mvp-local.md#open-decisions-that-still-affect-phase-1) to verify the preview and snapshot include the selection or the brief reports a conflict.

Resolved shared decisions (2026-12-15, detailed in [`mvp-local.md`](mvp-local.md) SD-21–SD-24, SD-26):

- **OD-01** (implements **D-29**, resolves **Q-13**): use one single Anthropic API key and one single OpenAI API key for the studio (official pay-as-you-go APIs, not consumer subscriptions), entered manually by each operator in Settings during setup (never bundled in the SPA, installer, or source).
- **OD-02**: balanced default models (`claude-sonnet-5-5` for script/rewrite, `gpt-image-2.6-sunburst` at `quality: high` for render), with operator model override per step in Settings.
- **OD-03**: on-slide Vietnamese text rendered directly by the image model (no code text-overlay step).
- **OD-04**: 1080 × 1920 px (9:16 vertical) JPEG per verified TikTok photo-carousel specs (rendered at `1152x2048` and downscaled to `1080x1920`).
- **OD-05**: no slide-1 anchoring for now (independent parallel slide renders; anchor-slide referencing deferred as a future enhancement).
- **OD-07**: token budget + default max 10 latest unpinned patterns/lessons + up to 3 operator-pinned critical patterns/lessons per table.

### Validation spikes

| ID     | What to prove                                                                                                                                                                                                                               | Exit evidence                                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| VAL-01 | Durable function behaviour on the chosen runtime: `map` with `maxConcurrency`, step retry, replay after a forced crash without repeating a finished image call, an invoke idempotency option, and reading execution status for the sweeper. | Spike log showing one paid image call per slide across a forced crash.                                                       |
| VAL-02 | MongoDB Node driver from Lambda to the Atlas free cluster: connection reuse across warm invocations, pool size, latency from `ap-southeast-1`.                                                                                              | p95 query latency and connection count under eight concurrent runs.                                                          |
| VAL-03 | Claude returns the slide JSON reliably from the Vietnamese SOP template with lock images attached.                                                                                                                                          | 20 fixture briefs, including a non-hair-care product (AC-10), with valid JSON on the first attempt or after one repair call. |
| VAL-04 | Image quality on 3 real products and 3 real characters: pack and face consistency, Vietnamese text accuracy, latency per slide, JPEG size.                                                                                                  | Contact sheets reviewed by Trân and Trúc. Recorded latency and size. Informs OD-02, OD-03, OD-04.                            |
| VAL-05 | Anchor-slide reference vs independent slides.                                                                                                                                                                                               | Side-by-side sets judged by the operators.                                                                                   |
| VAL-06 | AC-06 on the studio’s manually entered OpenAI API key (D-29): eight jobs at once for one operator, all reaching a contact sheet, 429s absorbed.                                                                                                                            | Run report with per-job duration and retry counts.                                                                           |
| VAL-07 | AppSync admits a Google ID token for an account that was never created ahead of time, rejects a token whose audience is not this app’s client ID, and rejects a subscription whose `ownerId` is not the caller. A pipeline IAM notify reaches only that owner’s client. | Log of three accounts: a new sign-in, a rejected audience, and a subscription that receives only its own job.                 |
| VAL-08 | SSM `SecureString` with the AWS-managed key costs $0 at this call volume, cached at cold start.                                                                                                                                             | Billing check after one week.                                                                                                |
| VAL-09 | AWS account readiness: Paid plan, AppSync and Lambda in `ap-southeast-1`, Lambda concurrency quota at least 20, Atlas free cluster available in the same region, and whether this account still has the 12-month AppSync allowance.           | Service Quotas screenshot, API region, and the account’s AppSync free-tier status.                                           |

### Technical risks

| ID   | Risk                                                                                 | Owner and mitigation                                                                                         |
| ---- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| TR-1 | Image model consistency on pack and face is not good enough without a checker (P3).  | VAL-04 and VAL-05. The FR-26 checker is Next. Lessons and regenerate notes are the initial-release levers.   |
| TR-2 | Shared OpenAI API key rate tier slows eight concurrent jobs (or more when multiple operators generate concurrently under D-29). | OD-08, VAL-06. Backoff design.                                                                               |
| TR-3 | The free Atlas cluster fills or is throttled at volume.                              | 30-day deletion of in-app jobs (D-26), monitoring at 300 MB, OD-10.                                         |
| TR-4 | Output repos exceed GitHub’s recommended size.                                       | OD-06, the `OutputStore` switch, and a nightly size check.                                                   |
| TR-5 | Four vendors (Cloudflare, AWS, Atlas, GitHub) increase setup and credential surface. | Infrastructure as code for the AWS pieces, a single setup runbook in delivery planning, secrets only in SSM. |
| TR-6 | Durable functions are a newer Lambda feature with fewer community examples.          | VAL-01 before commitment. Fallback: the SQS fan-out design in section 8.                                     |

### Stage exit

Exit is **not met**.

Met: every in-scope requirement (FR-01–FR-19, FR-43–FR-46, NFR-01–NFR-09) has a design path, including D-25 (any Google account), D-26 (30-day in-app retention shown in the UI), D-27 (Generating script and Generating slides), and D-29 (single studio Anthropic and OpenAI API keys entered manually at setup). Interfaces, data, and the state machine are defined. The API is AppSync (SD-02). Alternatives are evaluated. Each technical risk has a mitigation and a spike.

Unmet: VAL-01, VAL-03, VAL-04, VAL-06, and VAL-07 have not run. OD-01 through OD-05 and OD-07 are resolved; VAL-04 checks quality on the chosen defaults. [OD-24–OD-27](#open-decisions) remain open for import and shared context. This hosted design is also stale for D-36, D-37, D-45, D-46–D-49, D-50–D-55, and Phase 1 SD-45–SD-47. Phase 1 follows [`mvp-local.md`](mvp-local.md). A later hosted revision must add remake, step-scoped lessons, lesson remove, style research from attached downloaded posts, criteria adjustment, remake topic fill, approval-mode default, D-50 criterion explanations, D-51 brand placement, D-52 packaged-good catalog, D-53/D-54 remake source rules, D-55 uncapped style-research runs, the original-brief 2–20 slide guard, style-research dispatch outside the eight-job cap, and failed-run drop/retry before this file can be treated as current for those decisions.

Next owner: Engineering (unassigned) for VAL-01–VAL-09; Trân and Trúc for VAL-04 review. Delivery planning has no primary document yet. It can sequence the spikes first, then the slices: Google sign-in and settings → library → brief and pipeline → contact sheet → filing.
