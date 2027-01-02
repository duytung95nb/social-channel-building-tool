# Validation report

Status: **Draft** (2026-12-17; US-51 harness result recorded 2027-01-02; US-52 write-up recorded 2027-01-02; US-06 VAL-03 and VAL-04 recorded 2027-01-02; US-13 packaged VAL-11 key search recorded 2027-01-02). Scope is milestone MS-1, the packaged walking skeleton, plus the MS-0 VAL-17 harness half from US-51 and the US-52 write-up of that harness, plus the MS-0 VAL-03 and VAL-04 write-up from US-06, plus the US-13 packaged VAL-11 key search on this Mac. This report does not recommend `v1.0.0`. Stage 06 exit stays open until the later milestones record their journeys.

**Wording alignment (2026-12-30):** Language in this note follows the product-definition wording review. Role name **operator** stays.

**Style research and operator adjustment (D-45–D-49):** Product definition starts visual-style research from downloaded posts the operator attaches and stores one style prompt per attached post (AC-28). The operator can add, remove, and update criteria (AC-29) and lessons they created (AC-30). A carousel style-prompt write fills the remake topic (AC-31). Approval mode is the default run (AC-32). VAL-17 in `mvp-local.md` records the attach-downloaded-posts path. The MS-0 harness half is recorded under US-51 and US-52 below. App VAL-17, including brief selection, queue listing, Chromium still frames, SD-46 dispatch, and SD-47 failed-run retry or drop, stays MS-9. VAL-18 stays MS-10. App VAL-17, AC-28–AC-32, VAL-18, and later-milestone journeys have not run. R1 stays no-go.

**Closed MVP product questions (D-50–D-55, 2026-12-30):** Later acceptance must check D-50 default criterion explanations, D-51 story-assigned brand placement (AC-02, M8), D-52 packaged-good catalog lock (AC-14), D-53 remake brief with no rights-confirmation step, D-54 remake source from another channel (AC-25, VAL-16), and D-55 a four-post style-research run (AC-28, VAL-17). The US-51 harness used the D-50 explanations and a four-post run. US-52 records whether those live replies followed the D-50 explanations. App checks for D-50–D-55, VAL-16, and app VAL-17 have not run. R1 stays no-go.

Sources: [user stories](../04-delivery-planning/user-stories/README.md) US-06–US-13, US-51, and US-52, [delivery plan](../04-delivery-planning/delivery-plan.md) MS-0 gate, MS-1 gate, MS-0 VAL-17 harness, WB-06, WB-08, WB-20, DP-03, and section 5, [mvp-local.md](../03-solution-design/mvp-local.md) VAL-03, VAL-04, VAL-11, VAL-17, VAL-18, SD-12, SD-13, SD-21, SD-22, SD-23, SD-26, SD-29, SD-35, SD-40, SD-41, SD-44, SD-45, SD-51, SD-52, SD-53, SD-54, and SD-55, [product-definition.md](../02-product-definition/product-definition.md) (desktop MVP) D-32, D-50, D-51, D-55, AC-04, AC-10, AC-13, and AC-28, [implementation notes](../05-implementation/implementation-notes.md), tracked `spikes/ms0/sample-execution/output/`.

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

Out of this report: VAL-06, VAL-10, VAL-12, VAL-13, VAL-14, VAL-15, the Windows packaged VAL-11 search, app VAL-17, VAL-18, and MS-3 through MS-10 behavior. The US-06 write-up below records MS-0 VAL-03 and VAL-04 from the tracked sample-execution artifacts. MS-3 still reruns a VAL-03 subset through the app pipeline, and MS-7 still reruns VAL-04 on the release build. The US-51 harness result and the US-52 write-up below are the MS-0 half of VAL-17. They do not replace the MS-9 app run. VAL-18 stays MS-10. The US-13 write-up below records the packaged VAL-11 key search on this Mac arm64 `.app`.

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
| Does the MS-0 downloaded-post harness attach fixture clips and carousels and write one `claude-haiku-5-5` style prompt per attached post? | US-51 QE round 3, a 2027-01-02 fixture-test re-run, and a 2027-01-02 live `npm run spike:style-research` on this checkout. App VAL-17 is not this check. | US-51 |
| Does the MS-0 write-up record that harness result, including D-50 following, 200–300 words, three-post, four-post, empty, URL-only, and a recorded fail? | Read of gitignored `spikes/ms0/output/val-17/` after the 2027-01-02 live run, plus the US-51 tests for isolation and a recorded fail. App VAL-17 stays MS-9. VAL-18 stays MS-10. | US-52 |
| Do 20 fixture briefs return valid script JSON on the first attempt or after one repair? | Read of tracked `spikes/ms0/sample-execution/output/val-03/` on 2027-01-02. Each `script.json` was parsed with the harness validator. The high-quality image batch was not rerun. | US-06 |
| Do Trân and Trúc accept the 9 default-model contact sheets, judging pack and face with D-51? | Operator review of tracked `spikes/ms0/sample-execution/output/val-04/` contact sheets on 2027-01-02, plus latency and JPEG size from `summary.json`. | US-06 |
| After fixture keys are stored on the packaged Mac app, do `studio.sqlite` and `credentials.enc` contain no plaintext key, and does the bridge return `last4` only? | `tests/packaged-val11.test.ts` on the local `0.0.2` mac arm64 package, with fake provider replies. Windows packaged search is Not run on this host. | US-13 |

No operator sat with the app for this report. Trân and Trúc have no MS-1 session recorded. On 2027-01-02 they accepted the nine MS-0 VAL-04 contact sheets.

### US-03 — Prompt template v1

Status: **Pass** for MS-0 file acceptance. NFR-04 on the MS-0 VAL-04 sheets is recorded under US-06. App NFR-04 stays later.

| Check | Expected | Result |
| --- | --- | --- |
| Prompt file | `prompts/carousel/script.vi.md` exists with `promptTemplateVersion: v1` | Pass on this Mac. Automated text checks in `tests/config/model-config.test.ts` found the SOP duty phrases (story about the topic, per-slide content and image, consistent character and style, TikTok safe-zone). Windows CI run 51371740580 failed that file on `222afd5` because the checkout used CRLF; see DEF-MS0-01. |
| Slide count / JSON schema | The creative instruction does not set a product slide count and is not a JSON schema | Pass. The 2–20 guard stays US-04. |
| Model config | Versioned file with SD-21 defaults a job can snapshot | Pass: `config/model-config.v1.json`. |
| Operator confirmation | Template still requires those SOP duties | **Pass (2026-12-23).** The operator on this repository accepted v1 as ok for now. VAL-04 contact-sheet judgement by Trân and Trúc is recorded under US-06 and does not reopen this file story. |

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
| VAL-11 | Packaged app, no listener, no bundled key, no plaintext key, bridge returns `last4` only | Partial | Mac packaged key search Pass (V-US13-1 through V-US13-4). Fresh-install launch still finds no `credentials.enc` and no TCP listener on this Mac. Windows packaged VAL-11 is Not run. Full VAL-11 on both systems is not passed. |
| VAL-17 harness, SD-35, SD-40, SD-44, SD-51, D-50, D-55 | MS-0 fixture attach and one low-cost prompt write per attached post | Pass for attach, isolation, still frames, word counts, and recorded fail. Fail for frame-faithful D-50 description on 6 of 7 live writes. | US-51 and US-52. App VAL-17, including store, brief selection, queue listing, Chromium still frames, SD-46, and SD-47, stays MS-9 and is Not run. VAL-18 stays MS-10. |
| AC-28 | Attach downloaded posts, including three-post and four-post runs, and store one prompt per post | Not run | App AC-28 stays MS-9. The harness wrote 3 and 4 prompts; it did not store them in the studio or list a queue. |
| VAL-03, AC-10 script half | 20 fixture briefs, including a non-hair-care product, with valid JSON on the first attempt or after one repair | Pass | US-06. 19 briefs validated on the first attempt. `17-hair-heat` used one repair and then wrote valid JSON. |
| VAL-04, D-51 | Contact sheets on 3 products × 3 characters reviewed by Trân and Trúc, with latency and JPEG size | Pass | US-06. Trân and Trúc accepted the 9 sample-execution contact sheets on 2027-01-02. DP-03 keeps the SD-21 defaults. |

## 4. User and usability findings

No usability session was run. The launch test read the window title and body as `Carousel Studio`, the string `t('app.title')` returns from `src/shared/locales/vi.json`. That is an automated assertion, not an operator finding.

The D-32 copy “Không thể ghi vào thư mục đầu ra” is specified in Flow A of `mvp-local.md` and is absent from `vi.json`. There is no finding yet on whether that sentence is readable, because the probe screen does not exist.

The US-51 harness has no operator screen. Trân and Trúc have no style-research session recorded. The US-52 write-up is an engineer read of harness files, not an operator judgement of those prompts.

On 2027-01-02 Trân and Trúc accepted the nine VAL-04 contact sheets. Review used D-51: the featured product and character must match the brief on the slides the story places them on. A slide whose story beat does not feature them is not required to show them. Gitignored `spikes/ms0/locks/` was absent from this checkout, so this write-up does not re-compare the sheets to the original lock photographs. The operator judgement is the VAL-04 exit.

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

Story status in the backlog: Done. Work: WB-07. Harness merged in [PR #9](https://github.com/duytung95nb/social-channel-building-tool/pull/9) (`82027fb`). Status marked in [PR #11](https://github.com/duytung95nb/social-channel-building-tool/pull/11). QE round 3 reported PASS: 34 criteria passed, 1 unverifiable (CI green on macOS and Windows), 0 defects. An earlier 2027-01-02 write-up re-ran the fixture tests on `main` at `f893edb` while gitignored `spikes/ms0/output/val-17/` was absent. On 2027-01-02 this checkout at `dadadfb` reran `npm run spike:style-research`. The live output is on disk again. US-52 records that fresh read.

The SWE/QE loop was not restarted for this write-up. Preflight refused US-51 because status is already Done.

Fixture posts in `spikes/ms0/fixtures/style-research/posts.json`: `clip-phone-pour` (clip, held as `clip-phone-pour.mp4`), `carousel-label-steps`, `clip-product-only` (JPEG frame clip), and `carousel-sunscreen-routine`. These are generated fixtures, not operator-downloaded social files. `generateFixtureFrame` draws a 256×256 placeholder: a colored field, a white inset border, a filled circle, and a cream label with the frame filename.

| Check | Expected | Result |
| --- | --- | --- |
| V-US51-1 | The harness lives under `spikes/ms0/` and the app does not import it. | Pass. On 2027-01-02, `src/` had no `spikes/ms0` string. `npm run build` exited 0 and `out/` contained no `spikes/ms0` string. |
| V-US51-2 | The spike stays on the attach-downloaded-posts route (SD-35). It does not open TikTok, keep a research list, extract a listed post, or run VAL-18. | Pass. QE round 3 found no TikTok window, research list, or extraction path in the style-research harness. |
| V-US51-3 | Fixture clips and carousels attach from local files. Carousel slides and clip frames are `png`, `jpeg`, or `webp`. A clip may be `mp4`, `mov`, or `webm`. | Pass. `npx vitest run tests/spikes/ms0-style-research.test.ts` exited 0 on 2027-01-02: 1 file, 21 tests passed, including those attach cases. |
| V-US51-4 | Three attached posts write 3 prompts, not one blended prompt. | Pass. The 2027-01-02 live `three-post/summary.json` records `attachedCount` 3, `promptCount` 3. QE round 3 recorded the same counts. The fake-Anthropic three-post test still passed on 2027-01-02. |
| V-US51-5 | Four attached posts write 4 prompts and are not rejected for post count (D-55). | Pass. The 2027-01-02 live `four-post/summary.json` records `attachedCount` 4, `promptCount` 4. QE round 3 recorded the same counts. The fake-Anthropic four-post test still passed on 2027-01-02. |
| V-US51-6 | A run with no attached post writes no prompt. | Pass. The 2027-01-02 live `empty/summary.json` records `attachedCount` 0, `promptCount` 0. The empty-run test still passed on 2027-01-02. |
| V-US51-7 | On this attach route, a URL alone attaches nothing and is not fetched. | Pass. The 2027-01-02 live `url-only/summary.json` records `attachedCount` 0, `promptCount` 0. `url-only/attach.json` lists no posts. The URL-only attach test still passed on 2027-01-02. |
| V-US51-8 | Each attached post gets its own style-prompt call. That call receives that one post’s frames and caption, plus the seven default criteria and their D-50 explanations. It does not receive the other attached posts. | Pass for the request the harness builds. QE round 3 matched `DEFAULT_CRITERIA` in `spikes/ms0/style-prompt-json.ts` to the D-50 table and found the fake-Anthropic test asserting caption, image blocks, each criterion name and explanation, and the absence of the other captions. `buildStylePromptUserContent` still sends only that one post. Live request bodies are not written to disk. US-52 records whether the live replies described those frames. |
| V-US51-9 | A clip held as a video file is sent as still frames taken locally. The call does not send a native video file. The harness does not bundle `ffmpeg` (SD-51). Chromium still-frame taking stays US-49 and VAL-18. | Pass for the harness path. The 2027-01-02 live writes record `clip-phone-pour` `usedStillFrames: true` and `clip-product-only` `usedStillFrames: false` on both the three-post and four-post runs. `four-post/attach.json` holds `clip-phone-pour` as `clip-phone-pour.mp4` with `heldAsVideo: true`. `package.json` still has no `ffmpeg` dependency. Still frames were shown for generated Motion JPEG `mp4` and `mov` fixtures. Attach accepts `webm`; this spike did not take still frames from a `webm` file. |
| V-US51-10 | The style-prompt call uses `claude-haiku-5-5` and the studio Anthropic key from the environment. It does not use `claude-sonnet-5-5`, `claude-opus-5-6`, `claude-fable-5-2`, or any image model. | Pass. `STYLE_PROMPT_MODEL` is `claude-haiku-5-5`. Every 2027-01-02 live write records `model` `claude-haiku-5-5`. On 2027-01-02, `env -u ANTHROPIC_API_KEY npm run spike:style-research` exited 1 with `Missing environment ANTHROPIC_API_KEY. Keys stay in the environment.` `config/model-config.v1.json` still names `claude-sonnet-5-5` and `gpt-image-2.6-sunburst` at `quality: high`. |
| V-US51-11 | Each reply has the seven default criteria, each following the D-50 explanation and 200 to 300 words, or one repair then a recorded fail. | Pass for the seven names, the 200–300 word guard, one repair, and a recorded fail. The 2027-01-02 live run parsed all 7 `prompt.json` files: 49 criteria, each 200–276 words. Four of those 7 writes needed one repair and then wrote. This live run recorded no failed write. The tests still reject a missing criterion and 199/301 words, accept one repair, and record `status: failed` after a second invalid reply, with no third call and no leftover `prompt.json`. Implementation notes record that the first live run after the video-clip change wrote 2 prompts for 4 attached posts, with 2 recorded fails. Whether those live replies described the attached frames is US-52 V-US52-5. |
| V-US51-12 | The harness does not call a Douyin, TikTok, or RedNote API. Automated tests use fixture posts and fake Anthropic. Output for US-52 is on disk, including whether each clip prompt write used still frames. | Pass. The boundary test still passed on 2027-01-02. After the live rerun, gitignored `spikes/ms0/output/val-17/` holds `summary.json`, the four run folders, 7 `prompt.json` files, and `usedStillFrames` on each clip write. `git check-ignore` matches that path. A scan of those files found no API key. |
| V-US51-13 | This spike must not run the old channel-pack, ranking, or 6-month path. The SD-21 app defaults stay unchanged. OD-30 stays resolved as SD-35. | Pass. The boundary test still rejects those strings. App defaults in `config/model-config.v1.json` are unchanged. |
| V-US51-14 | Work-item definition of done: CI green on macOS and Windows. | Pass after QE. QE round 3 marked CI unverifiable. CI run [53124946656](https://github.com/duytung95nb/social-channel-building-tool/actions/runs/53124946656) on PR #9 head `74eb096` passed `test (macos-15)`, `test (windows-latest)`, `package-mac-arm64`, `package-win-x64`, and `package-win-arm64`. `draft-release` was skipped on that pull-request event. |

On 2027-01-02, darwin arm64, Node v22.20.0, `main` at `dadadfb`: `npm run typecheck` exited 0. `npm test` exited 0: 23 files, 114 tests passed. `npm run build` exited 0 and `out/` contained no `spikes/ms0` string. The live `npm run spike:style-research` exited 0 in 313,212 ms and printed `VAL-17 url-only: attached 0, wrote 0`, `empty: attached 0, wrote 0`, `three-post: attached 3, wrote 3`, and `four-post: attached 4, wrote 4`, all with `claude-haiku-5-5`.

App VAL-17 has not run. VAL-18 has not run. US-52 records this harness result below.

### US-52 — Record the style-research spike

Story status in the backlog: Done. Work: WB-08. Coding: None. Depends on US-51. This section is the MS-0 write-up. It does not scrape, fetch a URL, extract a TikTok post, invent a channel-pack path, or name a vendor. `config/model-config.v1.json` is unchanged.

The SWE/QE loop was not started for US-52. Preflight refuses Coding `None`.

| Check | Expected | Result |
| --- | --- | --- |
| V-US52-1 | The write-up names the fixture attached posts used. | Pass. The four fixture posts are `clip-phone-pour` (clip held as `clip-phone-pour.mp4`), `carousel-label-steps`, `clip-product-only` (JPEG frame clip), and `carousel-sunscreen-routine`. Three-post attach used the first three. Four-post attach used all four. |
| V-US52-2 | One `claude-haiku-5-5` prompt write per attached post. | Pass. Three-post wrote 3 prompts. Four-post wrote 4 prompts. Each write records `model` `claude-haiku-5-5`. Empty and URL-only wrote 0. |
| V-US52-3 | Each call received that one post’s frames and caption. | Pass for the request the harness builds. `buildStylePromptUserContent` sends that post’s id, kind, caption, and frames, plus the seven D-50 explanations. The fake-Anthropic test expects that caption and those image blocks, and expects the other captions to be absent. Live request bodies are not stored. None of the 7 live replies contained another fixture caption. |
| V-US52-4 | A clip held as a video file was sent as still frames. | Pass. Live `clip-phone-pour` writes record `usedStillFrames: true`. Live `clip-product-only` writes record `usedStillFrames: false`. Chromium still frames stay US-49 and VAL-18. |
| V-US52-5 | Each default criterion followed the D-50 explanation. | Fail for a frame-faithful description on 6 of 7 live writes. Each reply has the seven D-50 names and covers those topics in words. The attached frames are generated placeholders. Only `three-post/carousel-label-steps` described those placeholders: locked-off graphic, no person, no product, filename label. The other six writes described the caption as a photographed scene the frames do not show: a pour with hands and a serum bottle, a bathroom-shelf product, a person opening a pack and applying it to hair, or a woman blending sunscreen. `four-post/carousel-sunscreen-routine` Variation & continuity notes that the frames are placeholder cards, then still describes a photographed routine. This is a recorded harness finding for MS-9. It is not an operator judgement. |
| V-US52-6 | Each default criterion landed in 200 to 300 words. | Pass. All 49 live criteria are 200–276 words. The recorded `wordCounts` match a recount. Two criteria landed on the 200-word floor: four-post `carousel-label-steps` Native editing, and four-post `carousel-sunscreen-routine` Scene & physics. |
| V-US52-7 | Three attached posts record 3 prompt writes. | Pass. Live `three-post/summary.json`: `attachedCount` 3, `promptCount` 3, posts `clip-phone-pour`, `carousel-label-steps`, `clip-product-only`. |
| V-US52-8 | Four attached posts record 4 prompt writes and are not rejected for post count (D-55). | Pass. Live `four-post/summary.json`: `attachedCount` 4, `promptCount` 4. The fourth post is `carousel-sunscreen-routine`. |
| V-US52-9 | A run with no attached post records no prompt write. | Pass. Live `empty/summary.json`: `attachedCount` 0, `promptCount` 0, `writes` []. |
| V-US52-10 | On the attach route, a URL alone attaches no post. | Pass. Live `url-only/attach.json`: `attachedCount` 0, `posts` []. Live `url-only/summary.json`: `promptCount` 0. The candidate URL was `https://example.invalid/post/1` and was not fetched. |
| V-US52-11 | A failed prompt write is a recorded fail, not a silent skip. | Pass on the tests and on the earlier live run recorded in the implementation notes. The 2027-01-02 live rerun recorded 0 failed writes. The test `records a failed write instead of skipping it` still expects `status: failed` on `run.json` and no leftover `prompt.json`. The first live run after the video-clip change wrote 2 prompts for 4 attached posts, with 2 recorded fails. |
| V-US52-12 | App VAL-17, including brief selection, queue listing, Chromium still frames (SD-51), SD-46 dispatch, and SD-47 failed-run retry or drop, stays MS-9 work. | Pass as a scope record. The harness has no studio store, no **Hàng đợi** listing, no brief selection, no Chromium still frames, no SD-46 dispatch, and no SD-47 retry or drop. Those stay MS-9. App VAL-17 is Not run. |
| V-US52-13 | VAL-18 stays MS-10 work and is not this write-up. | Pass as a scope record. This write-up did not open TikTok, keep a research list, or extract a listed post. VAL-18 is Not run. |
| V-US52-14 | The SD-21 app defaults are unchanged by this spike model. | Pass. `config/model-config.v1.json` still names `claude-sonnet-5-5` for script and rewrite, and `gpt-image-2.6-sunburst` at `imageQuality` `high`. The spike model stays `claude-haiku-5-5` in the harness only. |
| V-US52-15 | OD-30 stays resolved as SD-35 for the attach route. | Pass. The live run attached local fixture files. A URL alone attached nothing. The harness did not call a network API. |

Live write latencies on 2027-01-02, in milliseconds: three-post `clip-phone-pour` 70,950 (repaired), `carousel-label-steps` 39,437 (repaired), `clip-product-only` 36,242; four-post `clip-phone-pour` 39,325 (repaired), `carousel-label-steps` 40,729, `clip-product-only` 34,887, `carousel-sunscreen-routine` 49,921 (repaired). The harness does not write token usage or dollar cost.

The MS-0 harness half of VAL-17 is recorded. Attach, one prompt per post, still frames, word counts, empty and URL-only runs, and a recorded fail hold. Frame-faithful D-50 description does not hold on 6 of 7 live writes against these generated fixtures. App VAL-17 stays MS-9. VAL-18 stays MS-10. This result does not close MS-9 or R1.

### US-06 — Record the spike and lock defaults

Story status in the backlog: Done. Work: WB-06. Coding: None. Depends on US-04, US-05, and operator review. This section is the MS-0 write-up. It reads tracked `spikes/ms0/sample-execution/output/`. It does not rerun the 72-slide `quality: high` batch. `config/model-config.v1.json` stays `claude-sonnet-5-5` for script and rewrite, and `gpt-image-2.6-sunburst` at `imageQuality` `high`.

The SWE/QE loop was not started for US-06. Preflight refuses Coding `None`.

On 2027-01-02 this checkout held 20 VAL-03 folders and 9 VAL-04 folders under that sample-execution path. Gitignored `spikes/ms0/output/` and gitignored `spikes/ms0/locks/` were absent. A scan of the sample-execution JSON files found no API key.

VAL-03 used `claude-sonnet-5-5`. VAL-04 used `gpt-image-2.6-sunburst` at `quality: high`, request size `1152x2048`, output `1080x1920` JPEG. The nine VAL-04 briefs are `01-sop-hair` (Mai, shampoo, SOP hair wording), `02-non-hair-care` (Mai, sunscreen), `03-hair-shampoo-linh`, `04-hair-shampoo-ha`, `05-hair-serum-mai`, `06-hair-serum-linh`, `07-hair-serum-ha`, `08-sunscreen-linh`, and `09-sunscreen-ha`. That is 3 products × 3 characters.

| Check | Expected | Result |
| --- | --- | --- |
| V-US06-1 | VAL-03 records 20 briefs with valid JSON on the first attempt or after one repair. | Pass. On 2027-01-02 all 20 `script.json` files parsed and passed the harness validator: non-empty `caption`, 2–20 slides, each slide with non-empty `text`, `visual`, and `imagePrompt`. Slide counts were 6–9. `02-non-hair-care` is the non-hair-care brief. `01-sop-hair` uses the SOP hair-topic wording. |
| V-US06-2 | First-attempt or one-repair outcome is recorded per brief. | Pass. 19 briefs record `attempts` 1 and `repaired` false. `17-hair-heat` records `attempts` 2, `repaired` true, `latencyMs` 95,216, and then valid JSON. No brief needed a second repair. |
| V-US06-3 | Per-call VAL-03 `latencyMs` is in the sample `run.json` files. Command wall clock is in `iteration-report.md`. | Pass. Sample `latencyMs` values, in milliseconds: `01-sop-hair` 33,893; `02-non-hair-care` 42,637; `03-hair-shampoo-linh` 46,393; `04-hair-shampoo-ha` 41,147; `05-hair-serum-mai` 40,229; `06-hair-serum-linh` 36,113; `07-hair-serum-ha` 40,376; `08-sunscreen-linh` 32,146; `09-sunscreen-ha` 29,268; `10-hair-routine-morning` 44,413; `11-hair-nang-toc` 42,580; `12-hair-longhair` 22,287; `13-hair-cham-soc-toc` 27,254; `14-sunscreen-reapply` 30,708; `15-sunscreen-office` 27,960; `16-hair-after-swim` 41,273; `17-hair-heat` 95,216; `18-sunscreen-cloudy` 25,248; `19-hair-scalp` 43,407; `20-hair-ends` 45,935. Command wall clock remains VAL-03 `npm run spike:script` 789,038 ms. |
| V-US06-4 | VAL-04 writes 9 contact sheets and 72 `1080x1920` JPEGs. | Pass. Each of the 9 brief folders has `contact-sheet.jpg` and one JPEG per script slide. `summary.json` lists 72 slides, all `width` 1080 and `height` 1920. JPEG `byteSize` ranges from 82,175 to 268,447, mean 183,052. |
| V-US06-5 | Several reused VAL-04 slides still show `latencyMs` 0. | Pass. 21 slides record `latencyMs` 0: all 8 of `01-sop-hair`, all 8 of `03-hair-shampoo-linh`, and slides 1–5 of `04-hair-shampoo-ha`. The other 51 slides record 24,915–34,841 ms, mean 29,253. VAL-04 command wall clock remains 2,323,087 ms combined. |
| V-US06-6 | Operator review of pack and face uses D-51. Trân and Trúc accept the contact sheets, or they reject them. | Pass. On 2027-01-02 Trân and Trúc accepted the 9 contact sheets. Review used D-51: the featured product and character must match the brief on the slides the story places them on. A slide whose story beat does not feature them is not required to show them. This write-up did not rerun the high-quality batch. |
| V-US06-7 | DP-03 records keep defaults, change model or quality, or revisit image-rendered text (SD-22). | Pass. DP-03 keeps the current defaults. SD-21 stays `claude-sonnet-5-5` and `gpt-image-2.6-sunburst` at `quality: high`. SD-22 stays image-rendered Vietnamese text. `config/model-config.v1.json` is unchanged. |
| V-US06-8 | OD-14, OD-15, OD-16, and OD-17 starting values are SD entries in `mvp-local.md`. | Pass for the answers recorded on 2027-01-02. OD-16 stays SD-29. OD-14 is SD-52: an uncertain paid outcome is a recorded fail, and the operator runs that component again. OD-15 shared-key demonstration is SD-53: two offline profiles do not need to demonstrate that they used the same studio keys. OD-17 starting values are SD-54: each machine caps itself at eight carousel jobs, with a per-job render cap of 4. SD-55 later closed the OD-15 key-entry path: each operator types or pastes both keys into the first-launch and **Cài đặt** form. |
| V-US06-9 | MS-3 still reruns a VAL-03 subset through the app. MS-7 still reruns VAL-04 on the release build. | Pass as a scope record. This write-up is the MS-0 harness evidence. App VAL-03 and release-build VAL-04 have not run. |

An engineer read of the nine contact sheets, separate from the operator judgement, found readable Vietnamese diacritics on the sheets, one consistent character within each sheet, and one consistent pack within each product family. Product-only and character-only slides appear where the story beat does not place the other. That read does not replace V-US06-6.

MS-0 VAL-03 passed. Trân and Trúc accepted VAL-04. DP-03 keeps the SD-21 defaults. This result does not close MS-3, MS-7, or R1.

### US-13 — Store and verify both API keys

Story status in the backlog: Ready. Work: WB-20. This write-up does not mark US-13 Done.

| Check | Expected | Result |
| --- | --- | --- |
| V-US13-1 | The packaged Mac app stores fixture keys and leaves no plaintext fixture secret in `studio.sqlite` or `credentials.enc`. | Pass on this Mac. On 2027-01-02, `npm run pack:mac` produced `dist/Carousel Studio-0.0.2-mac-arm64.dmg` and `dist/mac-arm64/Carousel Studio.app`. `npx vitest run tests/packaged-val11.test.ts` launched that packaged binary with temp user data and fake provider replies, submitted both fixture keys, and found those secrets absent from `studio.sqlite` and `credentials.enc`. The assertion text does not print the fixture secret. |
| V-US13-2 | After entry, the bridge returns `configured`, `last4`, `verifiedAt`, and `status` only. | Pass on this Mac. The packaged probe read both credentials and the key lists were `configured`, `last4`, `status`, and `verifiedAt`. Each `last4` matched the last four characters of the fixture key. |
| V-US13-3 | After submit, the form is cleared and the renderer body does not contain the fixture secret. | Pass on this Mac. The packaged probe found both password fields empty and found neither fixture secret in the body text. |
| V-US13-4 | Automated tests refuse a write when encryption is unavailable, and a 401 marks `status = invalid`. | Pass. `tests/main/credentials.test.ts` refused the write when `safeStorage.isEncryptionAvailable()` was false, and a stubbed 401 stored `status` `invalid`. |
| V-US13-5 | The same packaged VAL-11 search runs on Windows. | Not run. This host is darwin arm64. Coding plan step 4 asks for both systems. |

No paid Anthropic or OpenAI call was made. The packaged search used `CAROUSEL_STUDIO_FAKE_PROVIDER=1`. Fresh install still blocks **Brief mới** until both keys are valid; that UI check is in the credential unit tests, not an operator session.

## 6. Non-functional results

| Area | Result |
| --- | --- |
| Security | Pass for the local preload surface and the no-listener launch on this Mac (V-US07-2, V-US07-3, V-US07-5). Mac packaged VAL-11 key search Pass (V-US13-1 through V-US13-3). Windows packaged VAL-11 remains Not run. |
| Privacy | Pass for the logger fixtures (V-US10-2). The launch test found no `credentials.enc` before a key is stored. After the Mac packaged fixture store, `studio.sqlite` and `credentials.enc` contained no plaintext fixture secret (V-US13-1). No installer was scanned for bundled keys in this write-up. The 2027-01-02 style-research spike read `ANTHROPIC_API_KEY` from the environment. A scan of gitignored `spikes/ms0/output/val-17/` found no API key. |
| Accessibility | Inconclusive. MS-1 has no contact sheet. WCAG AA contrast is WB-34. The only visible string checked here is the product name. |
| Performance | MS-1 sets no latency target. MS-0 VAL-03 and VAL-04 latencies are recorded under US-06. VAL-04 nonzero slide calls on the kept resume set were 24,915–34,841 ms. |
| Reliability | Partial. Idempotent reopen passed (V-US08-3). The skipped-version refusal failed (V-US08-4). Sleep, wake, and kill recovery are MS-4. The US-51 harness records a failed prompt write instead of skipping it (V-US51-11, V-US52-11). |

## 7. Defects and severity

| ID | Severity | Story | Finding | Reproduction |
| --- | --- | --- | --- | --- |
| DEF-MS1-01 | Low, open | US-08 | The runner does not reject a stored schema version it does not support. A fresh database does receive both current schemas even though it records only the final version (2). The US-08 backlog is still marked Done; V-US08-4 remains open. | In `src/main/db.ts`, the migration only runs for `currentVersion < 2`, so a database already marked with a version above 2 is left untouched. `tests/db.test.ts` covers fresh creation and the version-1 upgrade, not rejection of an unsupported version. |
| DEF-MS1-02 | Low, resolved | US-08 | The implementation notes formerly listed `better-sqlite3` 11.8.1. Section 5 now records the locked version, 13.2.0. | Verified against the `node_modules/better-sqlite3` entry in `package-lock.json`. |
| DEF-MS1-03 | High, open on the draft release | US-12 | The Chrome-downloaded `Carousel.Studio-0.0.0-mac-arm64.dmg` installs an Apple silicon app that Gatekeeper reports as damaged. `identity: null` skipped the bundle seal. The local packager now uses `identity: "-"` and a rebuilt `dist/mac-arm64/Carousel Studio.app` verifies. The draft `v0.0.0` asset is still the unsealed DMG. | On 2026-12-19, macOS 26.2: copy the downloaded app to `/Applications/Carousel Studio.app`. `xattr -l` shows `com.apple.quarantine` from Chrome. `codesign -dv` shows `Identifier=Electron` and `Sealed Resources=none`. `codesign --verify --deep --strict` prints `code has no resources but signature indicates they must be present`. Double-click shows “damaged and can’t be opened”. |
| DEF-MS0-01 | Medium, fix in working tree, Windows CI not rerun | US-03 | `tests/config/model-config.test.ts` required LF front matter. Windows CI checkout of `prompts/carousel/script.vi.md` used CRLF, so `test (windows-latest)` failed on `222afd5`. The test now normalizes `\r\n` to `\n` before the match. | CI run 51371740580, job `test (windows-latest)`: `AssertionError: expected '---\r\npromptTemplateVersion: v1\r\n-…' to match /^---\npromptTemplateVersion: v1\n---\n/`. Local reproduction: convert the prompt file to CRLF and run `npx vitest run tests/config/model-config.test.ts`. After the fix, that command passed on this Mac with both LF and CRLF copies. |
| DEF-MS0-02 | Medium, open for MS-9 | US-51, US-52 | On the 2027-01-02 live VAL-17 harness run, 6 of 7 `claude-haiku-5-5` writes described caption scenes the generated placeholder frames do not show. Word counts stayed in 200–300. The word-count guard does not check that the reply describes the attached frames. | Read `spikes/ms0/output/val-17/four-post/posts/carousel-label-steps/prompt.json` against `generateFixtureFrame` in `spikes/ms0/style-research-fixtures.ts`. The frames are a colored field, a circle, and a filename label. The prompt describes a person opening a pack and applying it to hair. V-US52-5 records the other five mismatched writes. |

## 8. Metric baseline and instrumentation check

MS-1 does not collect M7, M8, M10, M11, M14, M15, or M16. Those queries are WB-71. No baseline number is claimed.

The SD-19 sink is present and the tests above wrote sanitized rows to `errorLogs` and to a dated JSONL file. `usageEvents` is US-20 and is absent. Instrumentation for the milestone's own logging check is in place on this tree. Production metrics are not.

US-04 live-batch wall clock is recorded in [iteration-report.md](../08-measurement-iteration/iteration-report.md): VAL-03 `npm run spike:script` 789,038 ms; VAL-04 render commands 2,323,087 ms combined. On 2026-12-29 the default-model VAL-03 scripts and VAL-04 contact sheets are in tracked `spikes/ms0/sample-execution/output/`. Gitignored `spikes/ms0/output/val-17/` is present after the 2027-01-02 live style-research run. VAL-03 and VAL-04 gitignored output remains absent. US-06 records VAL-03 and VAL-04 from the sample-execution artifacts and does not rerun the `quality: high` batch. Per-call VAL-03 `latencyMs` and VAL-04 JPEG size are in that US-06 section. The 2027-01-02 `npm run spike:style-research` wall clock was 313,212 ms.

M19 is not measured. The US-51 harness wrote one prompt per attached fixture post on the 2027-01-02 live run. App style-research runs that store those prompts have not started. The harness does not write token usage or dollar cost.

## 9. Residual risks

| Risk | Why it remains |
| --- | --- |
| DR-5, ED-4 | SQLite and unsigned install behavior are only evidenced on one Mac. Windows x64 and Windows ARM64 have no build in this run. |
| ED-3 | The delivery plan still says the GitHub repository has not been switched to public and CI runners are unset. US-12 stops while the repository is private. |
| Dev-server port | The launch test used a `file:` URL with `ELECTRON_RENDERER_URL` unset. At the time of that run, `npm run dev` was `electron-vite dev` and listened on the Vite port. On 2026-12-17 the script was changed to `electron-vite preview`, which does not start that server. |
| Traversal log | The `studio://` handler writes a blocked path with `console.error` before returning 403. That line does not go through the sanitizer. This run did not put a key in a path. |
| Work-item definition of done | Section 9 of the delivery plan asks for CI green on macOS and Windows. There is no application CI. Local tests on one Mac do not meet that clause. |
| DEF-MS1-01 | An older build can accept a newer database without checking whether the schema is compatible. US-34 can inherit this gap. |
| US-51 live output is gitignored | Gitignored `spikes/ms0/output/val-17/` is on this checkout after the 2027-01-02 live rerun. A later checkout can lose those files again. The write-up in US-52 is the tracked record. |
| VAL-17 harness D-50 frame fidelity | Six of seven 2027-01-02 live writes described caption scenes the generated placeholder frames do not show (V-US52-5). MS-9 app VAL-17 still needs operator-readable posts and a check that each stored prompt describes that attached post. |
| VAL-04 lock photographs absent | Gitignored `spikes/ms0/locks/` was absent on 2027-01-02. Operator VAL-04 judgement used the tracked contact sheets. This write-up cannot re-compare those sheets to the original lock files. MS-7 still reruns VAL-04 on the release build. |
| OD-15 key-entry path | SD-53 closed the shared-key demonstration half. SD-55 closed the key-entry path. US-13 code is in this tree and is not marked Done. Windows packaged VAL-11 has not run on this host. |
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

R1 stays no-go. VAL-06, VAL-10, VAL-12, VAL-13, VAL-14, VAL-15, app VAL-17, and VAL-18 have no app evidence here. The Mac packaged VAL-11 key search is recorded under US-13. Windows packaged VAL-11 has not run. MS-0 VAL-03 passed. Trân and Trúc accepted MS-0 VAL-04. DP-03 keeps the SD-21 defaults. MS-3 still reruns a VAL-03 subset through the app pipeline, and MS-7 still reruns VAL-04 on the release build. The US-51 harness half of VAL-17 and the US-52 write-up are recorded above. That result does not close MS-9 or R1. App VAL-17 stays MS-9, including brief selection and queue listing. VAL-18 stays MS-10.

Next owner: engineering for US-09 and DEF-MS1-01; product owner for ED-3 and ED-4 before US-12; QE for US-13, including Windows packaged VAL-11; MS-3 for the app VAL-03 subset after US-06; MS-9 for app VAL-17, including whether a stored prompt describes the attached post (V-US52-5).
