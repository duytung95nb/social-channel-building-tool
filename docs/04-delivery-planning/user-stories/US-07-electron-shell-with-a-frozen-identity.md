# US-07 — Electron shell with a frozen identity

| | |
| --- | --- |
| ID | US-07 |
| Order | 7 |
| Status | Not started |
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

Main, preload, and a Vite + React + TypeScript renderer start. `contextIsolation` is on, `nodeIntegration` is off, and the window loads no remote content. The preload exports a typed operation list and nothing else. The app identifier and product name are written into `mvp-local.md` as an SD entry and into implementation notes before the first user-data path is created. A test or audit shows the preload surface matches the list. The process listens on no TCP port.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-07).
Read SD-13 and Flow A in docs/03-solution-design/mvp-local.md.

Create the Electron main process, a preload, and a Vite + React + TypeScript renderer. contextIsolation on, nodeIntegration off, no remote content. The preload exposes a typed operation map. Start with the operations this milestone needs (me, outputFolder). Later stories add operations; they do not expose generic ipcRenderer.

Before writing a user-data path, choose the app identifier and product name, record them as an SD entry in mvp-local.md and in implementation notes, and treat them as frozen. Electron derives the user-data directory from them.

Record the test runner as an implementation choice the first time you add a test. Assert the preload allow-list and that the app binds no TCP port. Do not add SQLite, provider clients, or a packager in this story.
```

## Coding plan

1. Record the frozen `appId` and product name. Do not rename them in a later story.
2. Scaffold main, preload, and renderer. Wire a single typed bridge.
3. Add the port assertion and the preload allow-list test.
4. Leave **Cài đặt**, catalog, and jobs as empty routes or absent until their stories. A blank window with the product name is enough.
