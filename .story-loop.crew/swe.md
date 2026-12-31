# SWE extensions

These rules extend the skill SWE card. They do not replace it.

- Run `npm run typecheck` and `npm test`. `npm test` builds with electron-vite and then runs Vitest.
- Put new automated tests under `tests/`. Style-research tests use fixture attached posts.
- Add new user-facing strings to `src/shared/locales/vi.json` and read them through `t()`.
- Add a renderer operation only when the story names it. Put the name on `operationNames` in `src/shared/operations.ts` and expose it only through `src/preload/index.ts`.
- Keep `sandbox` on in `src/main/index.ts`.
- App errors go through `src/main/logger.ts` and `src/shared/sanitizer.ts`. A throwaway spike CLI redacts secrets before print and does not import Electron main.
- Keep throwaway harness work under `spikes/ms0/`.
- Do not close an open `OD-xx` or `DP-xx` in `mvp-local.md`.
