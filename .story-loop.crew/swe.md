# SWE extensions

These rules extend the skill SWE card. They do not replace it.

- Apply the standing constraints in `docs/04-delivery-planning/user-stories/README.md`.
- After implementation or a fix, run `npm run typecheck` and `npm test`. `npm test` builds with electron-vite and then runs Vitest. Do not finish until both commands pass.
- Put new automated tests under `tests/`. Fake Anthropic and OpenAI. Style-research tests use fixture attached posts.
- Add new user-facing strings to `src/shared/locales/vi.json` and read them through `t()`. Do not hard-code operator copy in the renderer.
- Add a renderer operation only when the story names it. Put the name on `operationNames` in `src/shared/operations.ts` and expose it only through the existing preload bridge in `src/preload/index.ts`.
- Keep `contextIsolation` on, `nodeIntegration` off, and `sandbox` on in `src/main/index.ts`. Open no TCP port.
- App errors go through the SD-19 logger in `src/main/logger.ts` and the sanitizer in `src/shared/sanitizer.ts`. A throwaway spike CLI redacts secrets before print and does not import Electron main.
- Do not import or package `spikes/ms0/` from `src/`, `out/`, or the packager. Keep throwaway harness work under `spikes/ms0/`.
- If the story names an open `OD-xx` or `DP-xx`, stop. Do not close that decision in `mvp-local.md` and do not guess its answer in code.
- Do not write a later story's deliverable into this change. Leave another story's validation write-up, design close, or status change to that story.
- Record a deviation from `mvp-local.md` in `docs/05-implementation/implementation-notes.md`. Claim only behavior that tests have shown.
- Stop Electron, Vitest watch, and preview processes before you finish.
