# US-07 — Electron shell with a frozen identity

| | |
| --- | --- |
| ID | US-07 |
| Order | 7 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-1 |
| Work | WB-10 |
| Coding | Required |
| Depends on | US-02 |
| Blocks | US-08, US-11, and every later app story |
| Gate | — |
| Traces | SD-13, DG-9 |

## Story

As an operator, I want one desktop window that opens from an Electron app, so the studio is an installed program and a later rename cannot move the folder where my work lives.

## Done when

Main, preload, and a Vite + React + TypeScript renderer start. `contextIsolation` is on, `nodeIntegration` is off, and the window loads no remote content. The preload exports a typed operation list and nothing else. The app identifier and product name are written into `mvp-local.md` as an SD entry and into implementation notes before the first user-data path is created. A test or audit shows the preload surface matches the list. The process listens on no TCP port. Installers and the GitHub Release belong to US-12.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-07).
Read SD-13, DG-9, the window-isolation control, and Flow A in docs/03-solution-design/mvp-local.md.
Read WB-10 in docs/04-delivery-planning/delivery-plan.md.
This is the first story of MS-1. US-08 and US-11 start only after this story is Done.

Stop if US-02 is not Done. Leave the GitHub remote, spikes/ms0, SQLite, provider clients, the packager, Cài đặt, catalog screens, jobs, installers, and the GitHub Release to their own stories. The app build must not import spikes/ms0. Do not sign, notarize, or attach artifacts to a GitHub Release. US-12 publishes the unsigned macOS arm64, Windows x64, and Windows ARM64 installers.

Identity, before any user-data path. Proposal, to be written as SD-28 before shell code exists:
- appId: app.carouselstudio.desktop
- productName: Carousel Studio
Electron derives the user-data directory from productName. Expected paths: macOS ~/Library/Application Support/Carousel Studio, Windows %APPDATA%\Carousel Studio. appId is the bundle id US-12 must reuse. If a different SD entry already names these two strings, use that entry. Otherwise add SD-28 to the design-decisions table in mvp-local.md and record the same strings in docs/05-implementation/implementation-notes.md before any code calls app.setName or app.getPath('userData'). SD-27 is already the public update feed. A later story must not rename either string. A rejected proposal is changed in SD-28 before the shell is written.

Scaffold the app at the repository root, outside spikes/.
- Electron main, one preload, and a Vite + React + TypeScript renderer. Use electron-vite. Record that choice, the test runner, and the installed versions in implementation notes.
- One module owns the frozen appId and productName. One shared module owns the operation names and result types. Main, preload, and renderer import that module.
- Call app.setName('Carousel Studio') before app.whenReady and before any getPath('userData'). Tests may point userData at a temp directory. The production path stays Electron's default for the frozen product name.
- webPreferences: contextIsolation true, nodeIntegration false, sandbox true. The window loads the renderer from a local file, or from the Vite dev server only when a developer is running the app locally. Block other navigations and window opens. Set a content security policy that allows local scripts only.
- The preload calls contextBridge.exposeInMainWorld once. The exposed map is exactly me and outputFolder. ipcRenderer stays inside the preload. me resolves to { appId, productName, profile: null }. outputFolder resolves to { status: 'unchecked' }. Those handlers create no directory, open no database, and read no key.
- The renderer shows one window whose title and body are the product name returned by me. Leave routes for Cài đặt, the catalog, and jobs absent.

Tests. Use Vitest and record it as the implementation choice.
- The shared operation list equals me and outputFolder, and the preload source exposes that list once and does not re-export ipcRenderer.
- Launch the Electron main process with userData in a temp directory, with no dev-server URL, and assert that process and its children listen on no TCP port. Quit it when the assertion finishes. Record the host OS. US-12 repeats the check on the DP-02 machines.

Claim only behavior those tests show. The work-item definition of done in delivery-plan.md section 9 applies. Logging arrives in US-10, so this story does not add the SD-19 logger.
```

## Coding plan

1. Stop until US-02 is Done.
2. Write the identity proposal as SD-28 in `mvp-local.md` and in `docs/05-implementation/implementation-notes.md`: `appId` `app.carouselstudio.desktop`, product name `Carousel Studio`, and the macOS and Windows user-data paths. Do this before shell code. SD-27 is the public update feed and is already recorded. Create implementation notes with the sections in `docs/05-implementation/AGENTS.md`, and fill only this story's decision.
3. Add the electron-vite shell at the repository root: `src/main`, `src/preload`, `src/renderer`, and `src/shared`. Keep the frozen strings in one module. Keep the operation map in one shared module. Set the product name before `app.whenReady`.
4. Wire the preload to `me` and `outputFolder` only, with the stub results in the prompt. Set `contextIsolation`, `nodeIntegration`, `sandbox`, the navigation block, and the content security policy. The dev server stays on the developer-run path.
5. Add the Vitest allow-list test and the no-TCP-listener launch test. Record electron-vite, Vitest, versions, and the OS of the port check in implementation notes. Claim only what those tests show.
6. Leave the window as the product name on a blank page. **Cài đặt**, catalog, jobs, SQLite, the Vietnamese string file, the user-data file protocol, logging, and installers belong to US-08, US-09, US-10, US-11, and US-12.

MS-1 continues, after this story is Done, in backlog order: US-08 and US-11 (either may go first), then US-10, then US-09, then US-12. US-12 builds and publishes the unsigned installers.
