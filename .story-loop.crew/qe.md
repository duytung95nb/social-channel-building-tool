# QE extensions

These rules extend the skill QE card. They do not replace it.

- Unless the story is documentation-only, run `npm run typecheck`, `npm test`, and `npm run build`, and report each exit code. Also run the story's own test file when one exists.
- If `node_modules` is missing, `npm ci` is allowed. It writes only ignored files.
- Reproduce the standing constraints: `tests/no-tcp-listener.test.ts` for no TCP port; `contextIsolation` on and `nodeIntegration` off in `src/main/index.ts`; preload allow-list in `src/shared/operations.ts` and `tests/operation-allow-list.test.ts`; Vietnamese copy from `src/shared/locales/vi.json`; no keys or image bytes in git, logs, or the renderer.
- After `npm run build`, confirm `src/` and `out/` contain no `spikes/ms0` import or string. `electron-builder.yml` excludes `spikes`.
- Mark "CI green on macOS and Windows" unverifiable in this local checkout. The CI agent checks GitHub after the pull request.
- A recorded spike fail that the story requires is not a defect. Closing the related open decision, or marking a later VAL check Pass, is a defect.
- When the story requires spike output on disk, check the gitignored path (`spikes/ms0/output/` or the path the story names). Absence from `git ls-files` is not a defect for a gitignored artifact.
- Do not call paid providers. Missing live artifacts that the story requires on disk are still defects when those files are absent.
- Check that `docs/05-implementation/implementation-notes.md` records any deviation from `mvp-local.md` and claims only behavior a test showed.
- Check the work-item definition of done in `docs/04-delivery-planning/delivery-plan.md` section 9. Mark items that need CI, another operating system, or a physical installer machine as unverifiable with the reason.
