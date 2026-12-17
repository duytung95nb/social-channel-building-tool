# Implementation notes

Status: US-02, US-07, US-08, US-11, and US-10 are Done (2026-12-17). QE round 1 passed US-10: 21 criteria, 0 blocking defects. The Electron shell and sanitized logger exist. No provider client, installer, or GitHub Release exists.

## 1. Current implementation status by milestone

| Milestone | Status |
| --- | --- |
| MS-0 | US-02 done. Harness root is `spikes/ms0/` with a README only. US-03 and US-05 are the next MS-0 stories that can start. |
| MS-1 | US-07, US-08, US-11, and US-10 are Done. QE round 1 passed US-10 (21 criteria, 0 blocking defects). US-09 is Ready. No installer and no CI. CI green on macOS and Windows is unverifiable. |
| MS-2–MS-7 | Implementation has not started. US-15, US-18, and US-20 are Ready. |

## 2. Requirement-to-code and test mapping

| ID | Evidence |
| --- | --- |
| WB-02 / US-02 | `origin` is `git@github.com:duytung95nb/social-channel-building-tool.git`. `spikes/ms0/README.md` exists. `packaging/exclude.txt` lists `spikes/` for the US-12 packager. |
| SD-10, SD-17 | No installer. The exclude list is the rule a later package must honor. |
| ED-3 | Remote URL is set. SD-27 says the repository is public. The GitHub visibility setting has not been switched. CI runners are still open. |
| WB-10 / US-07 / SD-13 / SD-28 / DG-9 | `src/main`, `src/preload`, `src/renderer`, and `src/shared`. `npm test` builds with electron-vite and runs Vitest. The launch test opens the built window from a `file:` URL with no dev-server URL, checks the preload surface, and finds no TCP listener. |
| WB-14 / US-11 / NFR-01 | `src/shared/locales/vi.json` and `src/shared/i18n.ts`. User-facing labels use the resource file. |
| US-11 / slugify | `src/shared/slug.ts` and `tests/shared/slug.test.ts`. Strips Vietnamese diacritics and unsafe characters to produce pure ASCII slugs. |
| US-11 / studio:// | `src/main/index.ts` and `src/main/protocol-helper.ts`. Register `studio://` as a privileged scheme. Resolves paths against `userData` and rejects traversal (tested in `tests/main/protocol.test.ts`). |
| WB-13 / US-10 / SD-19 | `src/main/logger.ts` writes one sanitized row to `errorLogs` and one line to `logs/studio-YYYY-MM-DD.jsonl`. `src/shared/sanitizer.ts` redacts API keys, authorization values, data-image URLs, base64 runs of at least 256 characters, and named image-byte fields at any length (encoded fields such as `b64_json` and `imageBytes`, and format names such as `jpeg` and `png`, including short and non-base64 values). `logError` sanitizes the whole entry before either sink. `LogRendererErrorParams` allows `message`, optional `detail`, and optional `component`. `src/renderer/src/report-renderer-error.ts` forwards renderer failures through `logRendererError`. QE round 1 passed these checks: 21 criteria, 0 blocking defects. Evidence is in section 8. |

Claims below are limited to what those tests showed on this machine.

## 3. Significant decisions and rationale

- **SD-28 (2026-12-17, before any shell code or `app.getPath('userData')` call).** No earlier SD entry named the app identifier or product name. The frozen strings are `appId` `app.carouselstudio.desktop` and product name `Carousel Studio`. Electron derives the user-data directory from the product name. Expected paths: macOS `~/Library/Application Support/Carousel Studio`, Windows `%APPDATA%\Carousel Studio`. `appId` is the bundle id US-12 must reuse. SD-27 stays the public update feed. A later story must not rename either string. The production user-data path stays Electron's default for this product name. Tests may point `userData` at a temporary directory.
- **Shell toolchain (US-07).** electron-vite builds the main process, preload, and Vite + React + TypeScript renderer. Vitest is the test runner. `src/shared/identity.ts` owns the two frozen strings. `src/shared/operations.ts` owns the operation names and result types. Main calls `app.setName(productName)` and `app.setAppUserModelId(appId)` before `app.whenReady()`. The app user-model id is the same frozen `appId` US-12 must use as the bundle id.
- **Window (US-07, US-11, US-10).** `contextIsolation`, `nodeIntegration: false`, and `sandbox: true` are set on the window. The preload calls `contextBridge.exposeInMainWorld` once, with `me`, `outputFolder`, and `logRendererError`. A preload-world global (`__carouselPreloadIsolated`) is not part of that map; the launch test uses it to see that the page does not receive preload globals. The content security policy allows `script-src 'self'`, `img-src 'self' data: studio:`, and `connect-src 'self' studio:`. A navigation or new window is allowed only for the local file, or for the Vite origin when `ELECTRON_RENDERER_URL` is a loopback URL. Closing the window quits the app on every platform.
- **Logger (US-10, SD-19).** `logError` passes the whole entry through `sanitize` before appending to `errorLogs` and to `logs/studio-YYYY-MM-DD.jsonl` under the Electron user-data directory. That covers `message`, `detail`, and the other string columns when main calls `logError`. `LogRendererErrorParams` allows the renderer to supply `message`, optional `detail`, and optional `component`. `jobId`, `errorCode`, and `providerRequestId` are sanitized when main calls `logError`. The date in the file name is the UTC date of the entry timestamp. An omitted `retryable` is stored as NULL; `false` is 0 and `true` is 1. Renderer failures call `window.studio.logRendererError`, and main records them with `phase` `renderer`.
- **Vietnamese strings and slugs (US-11).** User-facing copy comes from `src/shared/locales/vi.json`. `src/shared/i18n.ts` provides a `t()` helper. `src/shared/slug.ts` converts Vietnamese input with diacritics into pure ASCII slugs for output paths, stripping unsafe characters.
- **App protocol (US-11).** `studio://` serves files from the `userData` directory only. `src/main/protocol-helper.ts` rejects traversal (e.g., `../`) and paths outside the root. The renderer uses `studio://` to show slide and catalog images without receiving raw filesystem paths.
- The product owner named the remote `git@github.com:duytung95nb/social-channel-building-tool.git`. It was already `origin` (fetch and push). No new repository was created and no release was published.
- On 2026-12-17 the product owner resolved OD-28 as SD-27: this repository is public, and the update feed is its public GitHub Release. DP-02 is macOS Apple silicon (M1, arm64), Windows x64, and Windows ARM64. The GitHub visibility setting was not changed in that documentation update. US-12 still publishes the installers.
- `spikes/ms0/` is the harness root from the delivery-plan proposal. The app must not import it. It is discarded after VAL-03 and VAL-04.
- Lock images for US-05 live in `spikes/ms0/locks/`. That directory is gitignored so image bytes are not committed to the public repository (SD-27, WB-05).

## 4. Deviations from the approved design

`me` returns `{ appId, productName, title: 'Carousel Studio', profile: null }` and `outputFolder` returns `{ status: 'unchecked' }`. The profile and the output-folder check arrive in US-09.

- **`logRendererError` (US-10).** `mvp-local.md` section 5 lists `errorLogs` and `openLogsFolder` for querying traces and opening `<userData>/logs/`. That operation table has no row that appends a renderer failure. US-10 requires those failures to cross the preload as a dedicated operation, so the bridge exposes `logRendererError`. It accepts `message`, optional `detail`, and optional `component`. Main calls `logError` with `phase` `renderer`. The allow-list test and the launch test expect the bridge keys `me`, `outputFolder`, and `logRendererError`.

## 5. Configuration, environments, and migrations

Ignored: `.env`, `.env.*` (`.env.example` may be committed later), `*.pem`, `spikes/ms0/locks/`, `node_modules/`, and `out/`.

Live API keys are not stored in the repository. Sanitizer tests use a short dummy key shape that is not an OpenAI-style credential (the static credential pattern does not match it).

- **DP-02 (2026-12-17).** The supported architectures are macOS Apple silicon (M1, arm64), Windows x64, and Windows ARM64. `better-sqlite3` is a native module that US-12 must rebuild for these targets.

- **SQLite (US-08, US-10).** The main process opens `studio.sqlite` in the Electron `userData` directory. The renderer does not have access. `better-sqlite3` is the engine. The migration runner is versioned. V1 creates `schema_version` and `profile`. V2 adds `errorLogs` and its indexes. `tests/db.test.ts` opened a version-1 file, upgraded it to version 2, and the existing profile row was still there. A second open stayed on version 2.

Installed on 2026-12-17 (lockfile: `package-lock.json`), Node v22.20.0:

| Package | Version |
| --- | --- |
| electron | 45.8.1 |
| electron-vite | 6.0.0 |
| better-sqlite3 | 11.8.1 |
| vite | 8.4.4 |
| @vitejs/plugin-react | 6.3.1 |
| react / react-dom | 19.3.1 |
| typescript | 7.0.2 |
| vitest | 5.1.2 |

`npm test` runs `electron-vite build` and then Vitest. `npm run dev` is the developer path and starts Vite. `npm run open` launches Electron against the built `file:` renderer. The launch test sets `CAROUSEL_STUDIO_USER_DATA` to a temp directory and `CAROUSEL_STUDIO_READY_FILE` to a temp file. Production sets neither. Those variables point the test at a temporary directory. The SD-19 logger is `logError`.

## 6. Operational and security considerations

The remote URL contains no secret. Credentials and lock images are ignored. The decision is that the repository is public (SD-27). Its GitHub visibility setting was not changed.

The tested process is the built main process with `ELECTRON_RENDERER_URL` unset. That run loaded a `file:` URL. `npm run dev` is outside that evidence and does listen on the Vite port.

`tests/main/logger.test.ts` threw an error whose text contained a short dummy `sk-` key shape, an `Authorization:` value, and a `data:image/png;base64` payload. The same call put that key shape on `component`, `jobId`, and the message, the authorization value on `errorCode`, the data URL on `providerRequestId`, and image fields on `detail`: a 1024-character `b64_json`, a 500-character `imageBytes`, a 5000-character non-base64 `jpeg`, and an 8-byte buffer. The `errorLogs` row and the `logs/studio-YYYY-MM-DD.jsonl` line both omitted the key shape, the authorization value, the data URL, those image fields, and the buffer bytes.

## 7. Known limitations and technical debt

- The work-item definition of done asks for CI green on macOS and Windows. QE round 1 marked that item unverifiable: this repository has no application CI. `npm test` passed on darwin arm64 only. Windows CI is not available in this environment. `git status` is clean. `git log efae9fe..HEAD` is `33a9516`, `c9f0aa1`, and `e15c13c`. US-10 is Done. The port check ran on one host: darwin arm64. US-12 repeats it on the DP-02 machines.
- `packaging/exclude.txt` is not enforced by a packager yet. A source walk shows `src/` does not mention `spikes/ms0`. US-12 must read the exclude list.
- `me` and `outputFolder` still return stubs (`profile: null`, `status: 'unchecked'`). The launch test found `studio.sqlite` under the temp user-data directory, and it found neither `credentials.enc` nor `output/`. It did not create `~/Library/Application Support/Carousel Studio` when that directory was absent. Electron still creates its own user-data directory when a process becomes ready; the test redirected that directory.
- The Nhật ký lỗi screen is US-28. This change records errors and does not show them in the window. The window text the launch test read was the product name `Carousel Studio`.
- Main registers listeners for `uncaughtException`, `unhandledRejection`, `preload-error`, and `render-process-gone` (except `clean-exit`). This run's tests covered the preload forward path and `logError`. They did not crash the renderer process or throw in the main process.
- `npm run dev` was not part of the passing run.

## 8. Verification performed

- `git remote -v` shows `origin` fetch and push as `git@github.com:duytung95nb/social-channel-building-tool.git`.
- `spikes/ms0/README.md`, `.gitignore`, and `packaging/exclude.txt` are in the working tree.
- No release was created.
- QE round 1 (2026-12-17) verdict PASS: 21 criteria, 0 blocking defects. `npm run typecheck` exit 0. `npm run build` exit 0. `npm test` exit 0: 8 files, 32 tests passed, on darwin arm64. CI green on macOS and Windows is unverifiable. This repository has no application CI. Windows CI is not available in this environment.
- The allow-list tests show the operation names are `me`, `outputFolder`, and `logRendererError`, the preload source calls `exposeInMainWorld` once, and that source does not re-export `ipcRenderer`. The launch test shows the built process and its children listen on no TCP port; `me` and `outputFolder` return the stubs; the bridge keys are those three names; the page has no `ipcRenderer`, `require`, or `process`; the preload global does not appear on the page; the renderer process is sandboxed; the window title and body are `Carousel Studio`; the URL starts with `file:`.
- `tests/main/logger.test.ts` appended a thrown error to `errorLogs` and `logs/studio-YYYY-MM-DD.jsonl`. The dummy key shape was absent from `component`, `jobId`, `message`, and `detail`. The authorization value, data URL, 1024-character `b64_json`, 500-character `imageBytes`, 5000-character `jpeg`, and buffer bytes were absent from both sinks. Omitted `retryable` was NULL; `false` was 0 and `true` was 1. The file name date matched the entry timestamp.
- `tests/renderer-error-log.test.ts` removed `<div id="root"></div>` from the built renderer, launched the app with `CAROUSEL_STUDIO_USER_DATA` set to a temp directory, and found one `logs/studio-YYYY-MM-DD.jsonl` line and one `errorLogs` row. Both recorded `phase` `renderer`, `component` `renderer`, and message `Missing #root`. `retryable` was NULL.
- `tests/db.test.ts` upgraded a version-1 database to version 2, kept the profile row, and left `errorLogs.retryable` nullable.
- `tests/shared/sanitizer.test.ts` covers a key-shaped string, authorization object keys, bearer strings, named image fields including a 2048-character `imageBytes`, a 500-character base64 run inside a message, an 8-byte buffer, a 1500-character `b64_json`, and nested arrays.
- `tests/shared/slug.test.ts` verified Vietnamese diacritic stripping, empty input, and unsafe character handling.
- `tests/main/protocol.test.ts` verified `studio://` resolution and traversal rejection.
- `tests/no-tcp-listener.test.ts` verified the localized app title in the renderer and window title.

## 9. Remaining work and blockers

US-03 and US-05 depend only on US-02 and have no open gate; both stay Ready. US-08, US-11, and US-10 are Done. QE round 1 passed US-10 (21 criteria, 0 blocking defects). US-09 is Ready: it depends on US-08 and US-11, and its gate is closed. US-15 is Ready on the same two stories, with its gate closed. US-18 and US-20 stay Ready on US-08. US-04 still waits on US-01, US-03, and US-05. US-12 still waits on US-09, so it stays Not started even though US-10 and US-02 are Done, and it stops if the repository is still private. US-28 waits on US-18. US-40 waits on US-12 and US-13. ED-1 and DP-05 are unchanged. OD-28 and DP-02 are recorded. The MS-1 gate (installers on both systems, no TCP listener there) is not closed. Work-item CI on macOS and Windows remains unverifiable: this repository has no application CI, `npm test` passed on darwin arm64 only, and Windows CI is not available in this environment.
