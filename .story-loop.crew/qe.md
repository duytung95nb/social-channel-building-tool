# QE extensions

These rules extend the skill QE card. They do not replace it.

- Reproduce standing constraints with `tests/no-tcp-listener.test.ts` and `tests/operation-allow-list.test.ts`, and by reading `src/main/index.ts`, `src/shared/operations.ts`, and `src/shared/locales/vi.json`.
- After `npm run build`, confirm `out/` contains no `spikes/ms0` string. `electron-builder.yml` excludes `spikes`.
- A recorded spike fail that the story requires is not a defect. Closing the related open decision, or marking a later VAL check Pass, is a defect.
- When the story requires spike output on disk, check the gitignored path. Absence from `git ls-files` is not a defect for a gitignored artifact.

- List in checksRun only commands whose exit code 0 is required for PASS; record an expected-nonzero probe such as a missing-key CLI in criterion evidence instead.
