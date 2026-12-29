# Validation report

Status: **Draft** (2026-12-17). Scope is milestone MS-1, the packaged walking skeleton. This report does not recommend `v1.0.0`. Stage 06 exit stays open until the later milestones record their journeys.

Sources: [user stories](../04-delivery-planning/user-stories/README.md) US-07–US-12, [delivery plan](../04-delivery-planning/delivery-plan.md) MS-1 gate and section 5, [mvp-local.md](../03-solution-design/mvp-local.md) VAL-11 and SD-13, [product-definition.md](../02-product-definition/product-definition.md) D-32 and AC-04, [implementation notes](../05-implementation/implementation-notes.md).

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

Out of this report: VAL-03, VAL-04, VAL-06, VAL-10, VAL-12, VAL-13, VAL-14, VAL-15, the key half of VAL-11, and MS-2 through MS-7 behavior.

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
| VAL-17 | Douyin style research on the OD-30 path: channel list, approved channels, 6-month window, 3-post cap, D-39 ranking, and style prompt. | Fail | US-51. Recorded access-path fail on official Douyin calls. |
| VAL-11 | Packaged app, no listener, no bundled key, no plaintext key, bridge returns `last4` only | Inconclusive | The port assertion passed on this Mac in dev-built Electron (V-US07-5). The launch test found no `credentials.enc`. The rest of the VAL-11 exit is the packaged app and US-13. |

## 4. User and usability findings

No usability session was run. The launch test read the window title and body as `Carousel Studio`, the string `t('app.title')` returns from `src/shared/locales/vi.json`. That is an automated assertion, not an operator finding.

The D-32 copy “Không thể ghi vào thư mục đầu ra” is specified in Flow A of `mvp-local.md` and is absent from `vi.json`. There is no finding yet on whether that sentence is readable, because the probe screen does not exist.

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

### VAL-17 — Douyin style-research spike

Story status in the backlog: In Progress. Work: WB-07, WB-08. QE round 4 failed 20 criteria with 2 defects.

| Check | Expected | Result |
| --- | --- | --- |
| V-VAL17-1 | A throwaway harness under `spikes/ms0/` tries documented official Douyin Open Platform calls only, without scraping or a third-party vendor. | Pass. `spikes/ms0/style-research/` contains the harness. The implementation uses the documented URLs in `douyin.ts` and `access.ts`. |
| V-VAL17-2 | One request either lists up to 10 channels with identity, follower count, and match reason, or records why that list cannot be obtained. | Pass. The 2026-12-29 run for “top trending in tooth brush marketing now” recorded a fail in `summary.json`: official search calls return a nickname but not a follower count, and require experimental access tokens and device IDs that were not in the environment. |
| V-VAL17-3 | After two approvals, the harness keeps at most 3 posts from the previous 6 months ranked by D-39, or records the shortfall. | Pass for the logic. `tests/spikes/ms0-style-research.test.ts` covers the approval, 6-month window, 3-post cap, and D-39 ranking with fixture data. The live run recorded the access fail before this step. |
| V-VAL17-4 | The style-prompt call uses `claude-haiku-5-5`, default criteria, and 200–300 word sections. | Pass for the logic. The same test suite fakes the prompt call and verifies the model ID and section word counts. |
| V-VAL17-5 | Output for US-52 is on disk. | Pass. `spikes/ms0/output/val-17/summary.json` exists with the access fail evidence and latency. |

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

## 6. Non-functional results

| Area | Result |
| --- | --- |
| Security | Pass for the local preload surface and the no-listener launch on this Mac (V-US07-2, V-US07-3, V-US07-5). The packaged VAL-11 review remains Not run. |
| Privacy | Pass for the logger fixtures (V-US10-2). The launch test found no `credentials.enc`. No installer was scanned. Live keys are not part of this run. |
| Accessibility | Inconclusive. MS-1 has no contact sheet. WCAG AA contrast is WB-34. The only visible string checked here is the product name. |
| Performance | Not run. MS-1 sets no latency target. |
| Reliability | Partial. Idempotent reopen passed (V-US08-3). The skipped-version refusal failed (V-US08-4). Sleep, wake, and kill recovery are MS-4. |

## 7. Defects and severity

| ID | Severity | Story | Finding | Reproduction |
| --- | --- | --- | --- | --- |
| DEF-MS1-01 | Low, open | US-08 | The runner does not reject a stored schema version it does not support. A fresh database does receive both current schemas even though it records only the final version (2). The US-08 backlog is still marked Done; V-US08-4 remains open. | In `src/main/db.ts`, the migration only runs for `currentVersion < 2`, so a database already marked with a version above 2 is left untouched. `tests/db.test.ts` covers fresh creation and the version-1 upgrade, not rejection of an unsupported version. |
| DEF-MS1-02 | Low, resolved | US-08 | The implementation notes formerly listed `better-sqlite3` 11.8.1. Section 5 now records the locked version, 13.2.0. | Verified against the `node_modules/better-sqlite3` entry in `package-lock.json`. |
| DEF-MS1-03 | High, open on the draft release | US-12 | The Chrome-downloaded `Carousel.Studio-0.0.0-mac-arm64.dmg` installs an Apple silicon app that Gatekeeper reports as damaged. `identity: null` skipped the bundle seal. The local packager now uses `identity: "-"` and a rebuilt `dist/mac-arm64/Carousel Studio.app` verifies. The draft `v0.0.0` asset is still the unsealed DMG. | On 2026-12-19, macOS 26.2: copy the downloaded app to `/Applications/Carousel Studio.app`. `xattr -l` shows `com.apple.quarantine` from Chrome. `codesign -dv` shows `Identifier=Electron` and `Sealed Resources=none`. `codesign --verify --deep --strict` prints `code has no resources but signature indicates they must be present`. Double-click shows “damaged and can’t be opened”. |
| DEF-MS0-01 | Medium, fix in working tree, Windows CI not rerun | US-03 | `tests/config/model-config.test.ts` required LF front matter. Windows CI checkout of `prompts/carousel/script.vi.md` used CRLF, so `test (windows-latest)` failed on `222afd5`. The test now normalizes `\r\n` to `\n` before the match. | CI run 51371740580, job `test (windows-latest)`: `AssertionError: expected '---\r\npromptTemplateVersion: v1\r\n-…' to match /^---\npromptTemplateVersion: v1\n---\n/`. Local reproduction: convert the prompt file to CRLF and run `npx vitest run tests/config/model-config.test.ts`. After the fix, that command passed on this Mac with both LF and CRLF copies. |
| DEF-1 | Blocker | US-51 | docs/03-solution-design/mvp-local.md closes OD-30 after a recorded official-path fail, guessing that AC-28 may proceed on the authorized account’s own videos. | OD-30 is marked Resolved and says style research in this MVP (AC-28) may proceed when the studio provides DOUYIN_ACCESS_TOKEN and DOUYIN_OPEN_ID for the authorized account’s own video list and fan count. The live harness wrote listedChannelCount 0, anthropicCalled false, and 'OD-30 is open'. access.ts still sets permittedPathNamed: false and od30Open: true and states the documented video list/fan count apply to the authorized account, not another channel named by a short request. implementation-notes.md still says OD-30 stays open. US-52 requires the fail be recorded and OD-30 stay open. Compare docs/03-solution-design/mvp-local.md:544 with spikes/ms0/output/val-17/summary.json, spikes/ms0/style-research/access.ts:7-28, docs/04-delivery-planning/user-stories/US-52-record-the-style-research-spike.md:23, and docs/05-implementation/implementation-notes.md:56,71,125. |
| DEF-2 | Major | US-51 | Later-story US-52 write-up is in this change and overstates VAL-17. | VAL-17 is marked Pass for US-51, and a VAL-17 section (lines 121-134) records the harness under WB-07 and WB-08. mvp-local.md:615 says VAL-17 has prior evidence from US-51 and US-52. US-52 is still Ready. VAL-17 in mvp-local.md also requires store and brief selection in MS-9, which this tree does not implement. Live run listed 0 channels and wrote no prompts. Read docs/06-validation/validation-report.md:59 and 121-134, docs/04-delivery-planning/user-stories/US-52-record-the-style-research-spike.md:21-23, and spikes/ms0/output/val-17/summary.json. |

## 8. Metric baseline and instrumentation check

MS-1 does not collect M7, M8, M10, M11, M14, M15, or M16. Those queries are WB-71. No baseline number is claimed.

The SD-19 sink is present and the tests above wrote sanitized rows to `errorLogs` and to a dated JSONL file. `usageEvents` is US-20 and is absent. Instrumentation for the milestone's own logging check is in place on this tree. Production metrics are not.

US-04 live-batch wall clock is recorded in [iteration-report.md](../08-measurement-iteration/iteration-report.md): VAL-03 `npm run spike:script` 789,038 ms; VAL-04 render commands 2,323,087 ms combined. On 2026-12-29 the default-model VAL-03 scripts and VAL-04 contact sheets are in tracked `spikes/ms0/sample-execution/output/`. Gitignored `spikes/ms0/output/` is still absent. VAL-03 and VAL-04 quality evidence remains US-06 work and is still out of this MS-1 report. US-06 reviews those sample-execution sheets and does not rerun the `quality: high` batch.

## 9. Residual risks

| Risk | Why it remains |
| --- | --- |
| DR-5, ED-4 | SQLite and unsigned install behavior are only evidenced on one Mac. Windows x64 and Windows ARM64 have no build in this run. |
| ED-3 | The delivery plan still says the GitHub repository has not been switched to public and CI runners are unset. US-12 stops while the repository is private. |
| Dev-server port | The launch test used a `file:` URL with `ELECTRON_RENDERER_URL` unset. At the time of that run, `npm run dev` was `electron-vite dev` and listened on the Vite port. On 2026-12-17 the script was changed to `electron-vite preview`, which does not start that server. |
| Traversal log | The `studio://` handler writes a blocked path with `console.error` before returning 403. That line does not go through the sanitizer. This run did not put a key in a path. |
| Work-item definition of done | Section 9 of the delivery plan asks for CI green on macOS and Windows. There is no application CI. Local tests on one Mac do not meet that clause. |
| DEF-MS1-01 | An older build can accept a newer database without checking whether the schema is compatible. US-34 can inherit this gap. |

## 10. Release recommendation and conditions

**No-go** for the MS-1 milestone gate.

The local shell, database, strings, protocol resolver, and logger match the checks marked Pass above, on one Mac, with the automated suite rerun after the merge. The gate also requires CI-built installers on both systems, a port check there, and the D-32 failure message. Those checks are Not run. VAL-11 is not passed.

This is not a conditional go. The missing installer evidence is the gate itself.

Conditions that have to be true before this report can move the milestone to go:

1. DEF-MS1-01 is fixed, or the accountable owner accepts the current runner in writing and the US-08 Done-when text is updated to match.
2. US-09 V-US09-1 through V-US09-5 pass, including the D-32 sentence from `vi.json`.
3. US-12 V-US12-1 through V-US12-6 pass on a draft public release: macOS arm64, Windows x64, and Windows ARM64.
4. The delivery plan's milestone definition of done is updated with that evidence, including CI on both systems.

R1 stays no-go. VAL-03, VAL-04, VAL-06, VAL-10, VAL-12, VAL-13, VAL-14, and VAL-15 have no evidence here, and the key half of VAL-11 has not run.

Next owner: engineering for US-09 and DEF-MS1-01; product owner for ED-3 and ED-4 before US-12.
