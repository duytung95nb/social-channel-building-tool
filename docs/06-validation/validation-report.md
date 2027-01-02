# Validation report

Status: **Draft** (2026-12-17; US-51 harness result recorded 2027-01-02). Scope is milestone MS-1, the packaged walking skeleton, plus the MS-0 VAL-17 harness half from US-51. This report does not recommend `v1.0.0`. Stage 06 exit stays open until the later milestones record their journeys.

**Wording alignment (2026-12-30):** Language in this note follows the product-definition wording review. Role name **operator** stays.

**Style research and operator adjustment (D-45–D-49):** Product definition starts visual-style research from downloaded posts the operator attaches and stores one style prompt per attached post (AC-28). The operator can add, remove, and update criteria (AC-29) and lessons they created (AC-30). A carousel style-prompt write fills the remake topic (AC-31). Approval mode is the default run (AC-32). VAL-17 in `mvp-local.md` records the attach-downloaded-posts path. The MS-0 harness half is recorded under US-51 below. App VAL-17, AC-28–AC-32, and later-milestone journeys have not run. R1 stays no-go.

**Closed MVP product questions (D-50–D-55, 2026-12-30):** Later acceptance must check D-50 default criterion explanations, D-51 story-assigned brand placement (AC-02, M8), D-52 packaged-good catalog lock (AC-14), D-53 remake brief with no rights-confirmation step, D-54 remake source from another channel (AC-25, VAL-16), and D-55 a four-post style-research run (AC-28, VAL-17). The US-51 harness used the D-50 explanations and a four-post run. App checks for D-50–D-55, VAL-16, and app VAL-17 have not run. R1 stays no-go.

Sources: [user stories](../04-delivery-planning/user-stories/README.md) US-07–US-12 and US-51, [delivery plan](../04-delivery-planning/delivery-plan.md) MS-1 gate, MS-0 VAL-17 harness, and section 5, [mvp-local.md](../03-solution-design/mvp-local.md) VAL-11, VAL-17, SD-13, SD-35, SD-40, SD-44, and SD-51, [product-definition.md](../02-product-definition/product-definition.md) (desktop MVP) D-32, D-50, D-55, AC-04, and AC-28, [implementation notes](../05-implementation/implementation-notes.md).

Result words used below: **Pass**, **Fail**, **Not run**, **Inconclusive**. A passing automated test is evidence for the assertion it contains. It does not close a check that the test never exercised.

## 1. Scope and release candidate

| | |
| --- | --- |
| Milestone | MS-1 — packaged walking skeleton |
| Stories | US-07, US-08, US-11, US-10, US-09, US-12 |
| Candidate | Merge `6310389`, with the same application source and tests as `origin/main` at `47a7f33`. `package.json` version is `0.0.0`. No GitHub Release or installer. |
| Host for this run | Darwin arm64, Node v22.20.0. The session host is darwin 25.2.0. |
| Merge verification | `npm run typecheck` and `npm test` (`electron-vite build` then Vitest) both exited 0; 8 files, 32 tests passed, 2026-12-17 22:11 local. |
| Prior evidence | `npm test` also passed 32 tests at `33a9516` on the same host on 2026-12-17 at 21:56 local; only documentation was uncommitted. |

Out of this report: VAL-03, VAL-04, VAL-06, VAL-10, VAL-12, VAL-13, VAL-14, VAL-15, the key half of VAL-11, app VAL-17, VAL-18, and MS-2 through MS-10 behavior. The US-51 harness result below is the MS-0 half of VAL-17. It does not replace the MS-9 app run.

The MS-1 gate in the delivery plan is: both CI-built installers open on test machines, a port check shows no listener, and output-folder failure shows the D-32 message.

## 2. Validation questions and methods

| Question | Method | Where the result is recorded |
| --- | --- | --- |
| Does the shell stay isolated, and does this Mac listen on no TCP port? | Vitest allow-list plus one launch of the built Electron process with `ELECTRON_RENDERER_URL` unset and user data in a temp directory. | US-07 |
| Does a fresh database migrate, and does a second open leave it in place? Does the runner refuse a skipped version? | `tests/db.test.ts`, then a read of `src/main/db.ts` for the refusal path. | US-08 |
| Do visible shell strings come from one UTF-8 file, does the slug helper keep ASCII paths, and does a path outside user data get a refusal? | `tests/shared/slug.test.ts`, `tests/main/protocol.test.ts`, and a read of `src/shared/locales/vi.json`, `src/shared/i18n.ts`, and the `studio://` handler. | US-11 |
| Do failures land in `errorLogs` and `logs/studio-YYYY-MM-DD.jsonl` with keys, authorization values, and image bytes redacted, including a renderer failure? | `tests/shared/sanitizer.test.ts`, `tests/main/logger.test.ts`, `tests/renderer-error-log.test.ts`. | US-10 |
| On first launch, can the operator set a display name and see a writable or unwritable output folder, with the D-32 Vietnamese failure? | No probe implementation and no probe test exist. Manual install is not possible yet. | US-09 |
| Do CI-built unsigned installers for macOS arm64, Windows x64, and Windows ARM64 open on matching machines, show version and source in **Cài đặt**, listen on no port, and show the D-32 message? | No workflow, packager, or draft release exists. | US-12 |
| Does the MS-0 downloaded-post harness attach fixture clips and carousels and write one `claude-haiku-5-5` style prompt per attached post? | US-51 QE round 3 on the live gitignored output, plus a 2027-01-02 re-run of fixture tests on this checkout. App VAL-17 is not this check. | US-51 |

No operator sat with the app for this report. Trân and Trúc have no MS-1 session recorded.

### US-03 — Prompt template v1

Status: **Pass** for MS-0 file acceptance. NFR-04 on live scripts is still VAL-03 / VAL-04.

| Check | Expected | Result |
| --- | --- | --- |
| Prompt file | `prompts/carousel/script.vi.md` exists with `promptTemplateVersion: v1` | Pass on this Mac. Automated text checks in `tests/config/model-config.test.ts` found the SOP duty phrases (story about the topic, per-slide content and image, consistent character and style, TikTok safe-zone). Windows CI run 51371740580 failed that file on `222afd5` because the checkout used CRLF; see DEF-MS0-01. |
| Slide count / JSON schema | The creative instruction does not set a product slide count and is not a JSON schema | Pass. The 2–20 guard stays US-04. |
| Model config | Versioned file with SD-21 defaults a job can snapshot | Pass: `config/model-config.v1.json`. |
| Operator confirmation | Template still requires those SOP duties | **Pass (2026-12-23).** The operator on this repository accepted v1 as ok for now. VAL-04 contact-sheet judgement by Trân and Trúc is a later check, not a reopen of this file story. |

## 3. Requirements and acceptance-criteria results

| ID | What MS-1 owes | Result | Evidence |
| --- | --- | --- | --- |
| SD-28, DG-9 | Frozen `appId` and product name before a user-data path | Pass | V-US07-4 |
| SD-13 | No TCP listener; renderer reaches main only through the preload | Pass on this Mac | V-US07-2, V-US07-3, V-US07-5. Windows and the packaged app are Not run. |
| SD-10 | SQLite in user data, versioned migrations, native module for DP-02 | Partial | V-US08-1 through V-US08-3 Pass. V-US08-4 Fail. Packaged binaries Not run. |
| NFR-01 | Vietnamese UI from a UTF-8 resource; ASCII slugs for output paths | Pass for the shell slice | V-US11-1, V-US11-2. Screens that do not exist yet are outside this slice. |
| SD-19 | Sanitized errors in `errorLogs` and rotated JSONL, including renderer errors | Pass on this Mac | V-US10-1 through V-US10-4. **Nhật ký lỗi** is US-28. |
| D-32, AC-04 | First launch probes `output/` and shows failure before Accept. A successful probe is not a filed carousel. | Not run | US-09. The cross-operator half of AC-04 stays in the enhancement. |
| SD-17, SD-25, SD-27 | Unsigned installers on a draft public GitHub Release, version and source in **Cài đặt** | Not run | US-12. ED-3 still records that GitHub visibility has not been switched and CI runners are unset. This run did not re-check GitHub. |
| VAL-11 | Packaged app, no listener, no bundled key, no plaintext key, bridge returns `last4` only | Inconclusive | The port assertion passed on this Mac in dev-built Electron (V-US07-5). The launch test found no `credentials.enc`. The rest of the VAL-11 exit is the packaged app and US-13. |
| VAL-17 harness, SD-35, SD-40, SD-44, SD-51, D-50, D-55 | MS-0 fixture attach and one low-cost prompt write per attached post | Pass for the harness half | US-51. App VAL-17, including store, brief selection, Chromium still frames, SD-46, and SD-47, is Not run. |
| AC-28 | Attach downloaded posts, including three-post and four-post runs, and store one prompt per post | Not run | App AC-28 stays MS-9. The harness wrote 3 and 4 prompts; it did not store them in the studio or list a queue. |

## 4. User and usability findings

No usability session was run. The launch test read the window title and body as `Carousel Studio`, the string `t('app.title')` returns from `src/shared/locales/vi.json`. That is an automated assertion, not an operator finding.

The D-32 copy “Không thể ghi vào thư mục đầu ra” is specified in Flow A of `mvp-local.md` and is absent from `vi.json`. There is no finding yet on whether that sentence is readable, because the probe screen does not exist.

The US-51 harness has no operator screen. Trân and Trúc have no style-research session recorded.

## 5. Functional, integration, and regression results

### US-07 — Electron shell with a frozen identity

Story status in the backlog: Done. Work: WB-10.

| Check | Expected | Result |
| --- | --- | --- |
| V-US07-1 | Main, preload, and the Vite + React + TypeScript renderer build, and the built window opens from a `file:` URL. | Pass. `electron-vite build` produced `out/main`, `out/preload`, and `out/renderer`. The launch test required `payload.url` to start with `file:`. |
| V-US07-2 | `contextIsolation` on, `nodeIntegration` off, `sandbox` on, no remote content on that launch. | Pass. The launch test expected those three preferences, and expected the page to have no `ipcRenderer`, `require`, or `process`. The content-security-policy test expects `script-src 'self'` and no `http:` or `https:` URL in the policy. |
| V-US07-3 | The preload exposes the shared operation list once and does not re-export `ipcRenderer`. | Pass. The allow-list test and the launch test expect `me`, `outputFolder`, and `logRendererError`. `logRendererError` is the US-10 deviation recorded in the implementation notes. The preload source is expected to call `exposeInMainWorld` once. |
| V-US07-4 | `appId` `app.carouselstudio.desktop` and product name `Carousel Studio` are the SD-28 strings, set before `app.whenReady`, and the test does not create `~/Library/Application Support/Carousel Studio` when that directory was absent. | Pass. The allow-list test checks the module and the source order. The launch test checks `me` and, when the real user-data directory was absent at start, that it is still absent at the end. |
| V-US07-5 | The built process and its children listen on no TCP port. | Pass on this Darwin arm64 host. The same check on Windows x64 and Windows ARM64 is US-12 and is Not run. |
| V-US07-6 | The app build does not import `spikes/ms0`. | Pass. The allow-list test finds no `spikes/ms0` reference under `src/`. |

`outputFolder` still returns `{ status: 'unchecked' }` and `me.profile` is null. That matches the US-07 stubs. The probe belongs to US-09.

### US-08 — SQLite in the user-data folder

Story status in the backlog: Done. Work: WB-11.

| Check | Expected | Result |
| --- | --- | --- |
| V-US08-1 | Opening the app creates `studio.sqlite` under the Electron user-data path. The renderer has no database handle. | Pass for the redirected path. The launch test finds `studio.sqlite` in the temp user-data directory. `getDb` lives in the main process. The production path was not opened: the launch test sets `CAROUSEL_STUDIO_USER_DATA`. |
| V-US08-2 | A fresh database applies the versioned migrations. Version 1 is `schema_version` and `profile` (`id`, `displayName`, `outputFolder`, `defaultStyleId`, `modelConfig`, `createdAt`). | Pass for the resulting schema. `tests/db.test.ts` opens an empty directory, finds `studio.sqlite`, and expects `profile` to have those columns. The stored version after a fresh open is 2, because the US-10 migration is in the same runner. |
| V-US08-3 | A second open does not reapply version 1. A version-1 file upgrades without losing its profile row. | Pass. The second-open test inserts one profile row and expects the count to stay 1. The upgrade test seeds version 1, expects version 2, and expects `profile-1` to remain. |
| V-US08-4 | The runner refuses to skip a version. | Fail. See DEF-MS1-01. |
| V-US08-5 | The native module is identified for macOS arm64, Windows x64, and Windows ARM64. | Pass for the choice. `package-lock.json` resolves `better-sqlite3` 13.2.0, and the implementation notes name that module for the three DP-02 targets. This run did not rebuild it for Windows. Those binaries belong to US-12. |

### US-11 — Vietnamese strings, slugs, and the app protocol

Story status in the backlog: Done. Work: WB-14.

| Check | Expected | Result |
| --- | --- | --- |
| V-US11-1 | Renderer copy comes from one UTF-8 resource file. | Pass for the strings this shell shows. `src/shared/locales/vi.json` holds `app.title` (`Carousel Studio`) and two Vietnamese protocol errors. Main sets `me.title` with `t('app.title')`. The renderer writes that title into the document title and the heading. The launch test expected both the title and the body to be `Carousel Studio`. |
| V-US11-2 | The ASCII slug helper strips Vietnamese diacritics and characters that are unsafe in paths. Empty input yields an empty slug. | Pass. `tests/shared/slug.test.ts` expects `Tiếng Việt có dấu` → `tieng-viet-co-dau`, `Đường đi quá xa` → `duong-di-qua-xa`, empty input → `''`, and strips `/`, `?`, `#`, and other unsafe characters. |
| V-US11-3 | The display string stays unchanged while the path uses the slug. | Inconclusive for a product path. The helper returns a new string and the tests do not write an output folder. No screen shows a display name beside a slug yet. That pairing arrives with output paths in later stories. |
| V-US11-4 | A request whose resolved path is outside the user-data directory is refused. | Pass for the resolver the handler calls. `resolveStudioPath` returns null for `../outside.txt`, `../../outside.txt`, `dir/../../outside.txt`, and `/../../outside.txt`. The `studio://` handler returns HTTP 403 and `t('errors.traversal_denied')` when the resolver returns null. No test issues a `studio://` request to a running app. An absolute-looking path such as `/etc/passwd` is pinned under the user-data root rather than read from the real filesystem. |

### US-10 — Logging and secret sanitizer

Story status in the backlog: Done. Work: WB-13. US-10 was merged into `origin/main` and QE round 1 passed 21 criteria with no blocking defects. The work-item definition of done also calls for green CI on macOS and Windows; this remains unverified because there is no application CI. The MS-1 gate stays open.

| Check | Expected | Result |
| --- | --- | --- |
| V-US10-1 | A failure appends one `errorLogs` row and one line in `logs/studio-YYYY-MM-DD.jsonl` under user data. | Pass. `tests/main/logger.test.ts` expects one JSONL file matching `studio-YYYY-MM-DD.jsonl`, one line, and the same message in the row and the line. |
| V-US10-2 | The sanitizer removes API keys, authorization values, and image bytes from message and detail before either sink. | Pass. The logger test puts a dummy key shape, an `Authorization:` value, a `data:image/png;base64` payload, a long `b64_json`, `imageBytes`, a non-base64 `jpeg`, and an 8-byte buffer through `logError`, and expects those raw values to be absent from the row and the JSONL line. `tests/shared/sanitizer.test.ts` covers the same shapes on the pure function, and expects ordinary `metadata`, `content`, and `caption` fields to stay unchanged. The fixture secret is a dummy shape, not a live key. |
| V-US10-3 | The JSONL file name date is the date on the entry timestamp. | Pass. The logger test expects `parsed.timestamp` to start with the date encoded in the file name. |
| V-US10-4 | A renderer error is forwarded through a dedicated preload operation into the same log, with `phase` `renderer`. | Pass. `tests/renderer-error-log.test.ts` removes `<div id="root"></div>` from the built renderer, launches the app, and expects one JSONL line and one `errorLogs` row with `phase` `renderer`, `component` `renderer`, and message `Missing #root`. |

The implementation notes say the tests did not crash the renderer process or throw from `uncaughtException` in the main process. Those listeners exist. This run did not add coverage for them. That leaves V-US10-4 covering the preload forward path the story names.

### US-09 — First launch: name and output folder

Story status: Ready in both the story file and the index. Work: WB-12. Its dependencies US-08 and US-11 are marked Done. No probe code or probe test exists. `vi.json` has no D-32 string. The launch test expects `output/` to be absent and `outputFolder.status` to be `unchecked`.

| Check | Expected | Result |
| --- | --- | --- |
| V-US09-1 | First launch asks for a display name and writes one `profile` row whose `outputFolder` is `output/` inside user data. | Not run |
| V-US09-2 | The main process creates `output/`, writes a probe file, and deletes it. **Kiểm tra lại** runs the probe again. | Not run |
| V-US09-3 | Failure shows the readable Vietnamese error and the folder location, and blocks the path that would treat the folder as usable. | Not run |
| V-US09-4 | A successful check is not treated as proof that a later accept can write (D-32). | Not run |
| V-US09-5 | Automated tests cover probe success and probe failure. | Not run |

### US-12 — Unsigned installers from CI

Story status: Not started. Work: WB-15. Depends on US-09 and US-10. The delivery plan records ED-3 (repository visibility not switched, CI runners unset) and ED-4 (test machines not named as available). This run did not re-check GitHub or the machines.

| Check | Expected | Result |
| --- | --- | --- |
| V-US12-1 | CI attaches a macOS arm64 `.dmg`, a Windows x64 `.exe`, a Windows ARM64 `.exe`, and the source to a draft GitHub Release of the public repository. | Not run |
| V-US12-2 | Each installer opens on a matching DP-02 machine, and the unsigned-launch steps are observed. | Fail on this Mac for the draft `v0.0.0` DMG (DEF-MS1-03). Windows installers Not run. |
| V-US12-3 | **Cài đặt** shows the running version and the source link for that version. | Not run |
| V-US12-4 | A port check on each installed app shows no listener. | Not run |
| V-US12-5 | The output-folder failure path on the installed app shows the D-32 message. | Not run |
| V-US12-6 | The installer contains no API key and no access token. | Not run |

### US-51 — Style-research downloaded-post spike

Story status in the backlog: Done. Work: WB-07. Harness merged in [PR #9](https://github.com/duytung95nb/social-channel-building-tool/pull/9) (`82027fb`). Status marked in [PR #11](https://github.com/duytung95nb/social-channel-building-tool/pull/11). QE round 3 reported PASS: 34 criteria passed, 1 unverifiable (CI green on macOS and Windows), 0 defects. This 2027-01-02 write-up re-ran the fixture tests on `main` at `f893edb`. Gitignored `spikes/ms0/output/val-17/` is absent on this checkout, so live `prompt.json` files were not re-read here. Live counts below are the QE round 3 inspection of that output.

The SWE/QE loop was not restarted for this write-up. Preflight refused US-51 because status is already Done.

Fixture posts in `spikes/ms0/fixtures/style-research/posts.json`: `clip-phone-pour` (clip, held as `clip-phone-pour.mp4`), `carousel-label-steps`, `clip-product-only` (JPEG frame clip), and `carousel-sunscreen-routine`. These are generated fixtures, not operator-downloaded social files.

| Check | Expected | Result |
| --- | --- | --- |
| V-US51-1 | The harness lives under `spikes/ms0/` and the app does not import it. | Pass. On 2027-01-02, `src/` had no `spikes/ms0` string. `npm run build` exited 0 and `out/` contained no `spikes/ms0` string. |
| V-US51-2 | The spike stays on the attach-downloaded-posts route (SD-35). It does not open TikTok, keep a research list, extract a listed post, or run VAL-18. | Pass. QE round 3 found no TikTok window, research list, or extraction path in the style-research harness. |
| V-US51-3 | Fixture clips and carousels attach from local files. Carousel slides and clip frames are `png`, `jpeg`, or `webp`. A clip may be `mp4`, `mov`, or `webm`. | Pass. `npx vitest run tests/spikes/ms0-style-research.test.ts` exited 0 on 2027-01-02: 1 file, 21 tests passed, including those attach cases. |
| V-US51-4 | Three attached posts write 3 prompts, not one blended prompt. | Pass. QE round 3 read live `three-post/summary.json`: `attachedCount` 3, `promptCount` 3. The fake-Anthropic three-post test still passed on 2027-01-02. |
| V-US51-5 | Four attached posts write 4 prompts and are not rejected for post count (D-55). | Pass. QE round 3 read live `four-post/summary.json`: `attachedCount` 4, `promptCount` 4. The fake-Anthropic four-post test still passed on 2027-01-02. |
| V-US51-6 | A run with no attached post writes no prompt. | Pass. QE round 3 read live `empty/summary.json`: `attachedCount` 0, `promptCount` 0. The empty-run test still passed on 2027-01-02. |
| V-US51-7 | On this attach route, a URL alone attaches nothing and is not fetched. | Pass. QE round 3 read live `url-only/summary.json`: `attachedCount` 0, `promptCount` 0. The URL-only attach test still passed on 2027-01-02. |
| V-US51-8 | Each attached post gets its own style-prompt call. That call receives that one post’s frames and caption, plus the seven default criteria and their D-50 explanations. It does not receive the other attached posts. | Pass. QE round 3 matched `DEFAULT_CRITERIA` in `spikes/ms0/style-prompt-json.ts` to the D-50 table and found the fake-Anthropic test asserting caption, image blocks, each criterion name and explanation, and the absence of the other captions. `buildStylePromptUserContent` still sends only that one post. |
| V-US51-9 | A clip held as a video file is sent as still frames taken locally. The call does not send a native video file. The harness does not bundle `ffmpeg` (SD-51). Chromium still-frame taking stays US-49 and VAL-18. | Pass for the harness path. QE round 3 recorded live `clip-phone-pour` `usedStillFrames: true` and `clip-product-only` `usedStillFrames: false`. `package.json` still has no `ffmpeg` dependency. Still frames were shown for generated Motion JPEG `mp4` and `mov` fixtures. Attach accepts `webm`; this spike did not take still frames from a `webm` file. |
| V-US51-10 | The style-prompt call uses `claude-haiku-5-5` and the studio Anthropic key from the environment. It does not use `claude-sonnet-5-5`, `claude-opus-5-6`, `claude-fable-5-2`, or any image model. | Pass. `STYLE_PROMPT_MODEL` is `claude-haiku-5-5`. On 2027-01-02, `env -u ANTHROPIC_API_KEY npm run spike:style-research` exited 1 with `Missing environment ANTHROPIC_API_KEY. Keys stay in the environment.` `config/model-config.v1.json` still names `claude-sonnet-5-5` and `gpt-image-2.6-sunburst` at `quality: high`. This write-up did not make a paid call. |
| V-US51-11 | Each reply has the seven default criteria, each following the D-50 explanation and 200 to 300 words, or one repair then a recorded fail. | Pass on the recorded live run and on the tests. QE round 3 parsed all 7 live `prompt.json` files: each criterion was 201–250 words, and sampled clip prompts covered the D-50 topics. Those files are absent now, so this write-up did not recount the words. The 2027-01-02 tests still reject a missing criterion and 199/301 words, accept one repair, and record `status: failed` after a second invalid reply, with no third call and no leftover `prompt.json`. Implementation notes record that the first live run after the video-clip change wrote 2 prompts for 4 attached posts, with 2 recorded fails; the next live run wrote 4 prompts. |
| V-US51-12 | The harness does not call a Douyin, TikTok, or RedNote API. Automated tests use fixture posts and fake Anthropic. Output for US-52 is on disk, including whether each clip prompt write used still frames. | Pass for the tests. Inconclusive for a fresh read of live output. The boundary test still passed on 2027-01-02. QE round 3 found the live output gitignored and untracked, with `usedStillFrames` on the clip writes. This checkout has no `spikes/ms0/output/` directory. |
| V-US51-13 | This spike must not run the old channel-pack, ranking, or 6-month path. The SD-21 app defaults stay unchanged. OD-30 stays resolved as SD-35. | Pass. The boundary test still rejects those strings. App defaults in `config/model-config.v1.json` are unchanged. |
| V-US51-14 | Work-item definition of done: CI green on macOS and Windows. | Pass after QE. QE round 3 marked CI unverifiable. CI run [53124946656](https://github.com/duytung95nb/social-channel-building-tool/actions/runs/53124946656) on PR #9 head `74eb096` passed `test (macos-15)`, `test (windows-latest)`, `package-mac-arm64`, `package-win-x64`, and `package-win-arm64`. `draft-release` was skipped on that pull-request event. |

On 2027-01-02, darwin arm64, Node v22.20.0, `main` at `f893edb`: `npm run typecheck` exited 0. `npm test` exited 0: 23 files, 114 tests passed. That suite is larger than the 112 tests QE round 3 recorded.

App VAL-17 has not run. VAL-18 has not run. US-52 is the remaining MS-0 write-up story; this section is the harness evidence that story asks to record.

## 6. Non-functional results

| Area | Result |
| --- | --- |
| Security | Pass for the local preload surface and the no-listener launch on this Mac (V-US07-2, V-US07-3, V-US07-5). The packaged VAL-11 review remains Not run. |
| Privacy | Pass for the logger fixtures (V-US10-2). The launch test found no `credentials.enc`. No installer was scanned. Live keys are not part of this run. |
| Accessibility | Inconclusive. MS-1 has no contact sheet. WCAG AA contrast is WB-34. The only visible string checked here is the product name. |
| Performance | Not run. MS-1 sets no latency target. |
| Reliability | Partial. Idempotent reopen passed (V-US08-3). The skipped-version refusal failed (V-US08-4). Sleep, wake, and kill recovery are MS-4. The US-51 harness records a failed prompt write instead of skipping it (V-US51-11). |

## 7. Defects and severity

| ID | Severity | Story | Finding | Reproduction |
| --- | --- | --- | --- | --- |
| DEF-MS1-01 | Low, open | US-08 | The runner does not reject a stored schema version it does not support. A fresh database does receive both current schemas even though it records only the final version (2). The US-08 backlog is still marked Done; V-US08-4 remains open. | In `src/main/db.ts`, the migration only runs for `currentVersion < 2`, so a database already marked with a version above 2 is left untouched. `tests/db.test.ts` covers fresh creation and the version-1 upgrade, not rejection of an unsupported version. |
| DEF-MS1-02 | Low, resolved | US-08 | The implementation notes formerly listed `better-sqlite3` 11.8.1. Section 5 now records the locked version, 13.2.0. | Verified against the `node_modules/better-sqlite3` entry in `package-lock.json`. |
| DEF-MS1-03 | High, open on the draft release | US-12 | The Chrome-downloaded `Carousel.Studio-0.0.0-mac-arm64.dmg` installs an Apple silicon app that Gatekeeper reports as damaged. `identity: null` skipped the bundle seal. The local packager now uses `identity: "-"` and a rebuilt `dist/mac-arm64/Carousel Studio.app` verifies. The draft `v0.0.0` asset is still the unsealed DMG. | On 2026-12-19, macOS 26.2: copy the downloaded app to `/Applications/Carousel Studio.app`. `xattr -l` shows `com.apple.quarantine` from Chrome. `codesign -dv` shows `Identifier=Electron` and `Sealed Resources=none`. `codesign --verify --deep --strict` prints `code has no resources but signature indicates they must be present`. Double-click shows “damaged and can’t be opened”. |
| DEF-MS0-01 | Medium, fix in working tree, Windows CI not rerun | US-03 | `tests/config/model-config.test.ts` required LF front matter. Windows CI checkout of `prompts/carousel/script.vi.md` used CRLF, so `test (windows-latest)` failed on `222afd5`. The test now normalizes `\r\n` to `\n` before the match. | CI run 51371740580, job `test (windows-latest)`: `AssertionError: expected '---\r\npromptTemplateVersion: v1\r\n-…' to match /^---\npromptTemplateVersion: v1\n---\n/`. Local reproduction: convert the prompt file to CRLF and run `npx vitest run tests/config/model-config.test.ts`. After the fix, that command passed on this Mac with both LF and CRLF copies. |

## 8. Metric baseline and instrumentation check

MS-1 does not collect M7, M8, M10, M11, M14, M15, or M16. Those queries are WB-71. No baseline number is claimed.

The SD-19 sink is present and the tests above wrote sanitized rows to `errorLogs` and to a dated JSONL file. `usageEvents` is US-20 and is absent. Instrumentation for the milestone's own logging check is in place on this tree. Production metrics are not.

US-04 live-batch wall clock is recorded in [iteration-report.md](../08-measurement-iteration/iteration-report.md): VAL-03 `npm run spike:script` 789,038 ms; VAL-04 render commands 2,323,087 ms combined. On 2026-12-29 the default-model VAL-03 scripts and VAL-04 contact sheets are in tracked `spikes/ms0/sample-execution/output/`. Gitignored `spikes/ms0/output/` is still absent. VAL-03 and VAL-04 quality evidence remains US-06 work and is still out of this MS-1 report. US-06 reviews those sample-execution sheets and does not rerun the `quality: high` batch.

M19 is not measured. The US-51 harness wrote one prompt per attached fixture post on the recorded live run. App style-research runs that store those prompts have not started. The harness does not write token usage or dollar cost.

## 9. Residual risks

| Risk | Why it remains |
| --- | --- |
| DR-5, ED-4 | SQLite and unsigned install behavior are only evidenced on one Mac. Windows x64 and Windows ARM64 have no build in this run. |
| ED-3 | The delivery plan still says the GitHub repository has not been switched to public and CI runners are unset. US-12 stops while the repository is private. |
| Dev-server port | The launch test used a `file:` URL with `ELECTRON_RENDERER_URL` unset. At the time of that run, `npm run dev` was `electron-vite dev` and listened on the Vite port. On 2026-12-17 the script was changed to `electron-vite preview`, which does not start that server. |
| Traversal log | The `studio://` handler writes a blocked path with `console.error` before returning 403. That line does not go through the sanitizer. This run did not put a key in a path. |
| Work-item definition of done | Section 9 of the delivery plan asks for CI green on macOS and Windows. There is no application CI. Local tests on one Mac do not meet that clause. |
| DEF-MS1-01 | An older build can accept a newer database without checking whether the schema is compatible. US-34 can inherit this gap. |
| US-51 live output absent | Gitignored `spikes/ms0/output/val-17/` is not on this checkout. The live word counts and `usedStillFrames` flags in V-US51-11 and V-US51-9 rest on QE round 3, not on a fresh read of those files. |
| Merge CI on `82027fb` | Push run [53240289896](https://github.com/duytung95nb/social-channel-building-tool/actions/runs/53240289896) passed macOS and Windows tests and both Windows package jobs. `package-mac-arm64` was cancelled. Later `main` run [53241962107](https://github.com/duytung95nb/social-channel-building-tool/actions/runs/53241962107) on `f893edb` passed tests and the three package jobs. |

## 10. Release recommendation and conditions

**No-go** for the MS-1 milestone gate.

The local shell, database, strings, protocol resolver, and logger match the checks marked Pass above, on one Mac, with the automated suite rerun after the merge. The gate also requires CI-built installers on both systems, a port check there, and the D-32 failure message. Those checks are Not run. VAL-11 is not passed.

This is not a conditional go. The missing installer evidence is the gate itself.

Conditions that have to be true before this report can move the milestone to go:

1. DEF-MS1-01 is fixed, or the accountable owner accepts the current runner in writing and the US-08 Done-when text is updated to match.
2. US-09 V-US09-1 through V-US09-5 pass, including the D-32 sentence from `vi.json`.
3. US-12 V-US12-1 through V-US12-6 pass on a draft public release: macOS arm64, Windows x64, and Windows ARM64.
4. The delivery plan's milestone definition of done is updated with that evidence, including CI on both systems.

R1 stays no-go. VAL-03, VAL-04, VAL-06, VAL-10, VAL-12, VAL-13, VAL-14, VAL-15, app VAL-17, and VAL-18 have no app evidence here, and the key half of VAL-11 has not run. The US-51 harness half of VAL-17 is recorded above. That result does not close MS-9 or R1.

Next owner: engineering for US-09 and DEF-MS1-01; product owner for ED-3 and ED-4 before US-12; US-52 to keep this harness write-up aligned with the story Done-when list.
