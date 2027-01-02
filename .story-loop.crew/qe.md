# QE extensions

These rules extend the skill QE card. They do not replace it.

- Reproduce standing constraints with `tests/no-tcp-listener.test.ts` and `tests/operation-allow-list.test.ts`, and by reading `src/main/index.ts`, `src/shared/operations.ts`, and `src/shared/locales/vi.json`.
- After `npm run build`, confirm `out/` contains no `spikes/ms0` string. `electron-builder.yml` excludes `spikes`.
- A recorded spike fail that the story requires is not a defect. Closing the related open decision, or marking a later VAL check Pass, is a defect.
- When the story requires spike output on disk, check the gitignored path. Absence from `git ls-files` is not a defect for a gitignored artifact.

- When the story requires a packaged-app or packaged-window check, run npm run pack:mac if dist/ is missing and verify on that Mac package; do not mark the check pass from the unpackaged electron-vite shell.
