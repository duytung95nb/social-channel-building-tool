# Shared crew extensions

These rules extend the skill's shared crew card. They do not replace it.

- This repository is Carousel Studio, a local Electron carousel studio. Phase 1 design is `docs/03-solution-design/mvp-local.md`. Standing constraints are in `docs/04-delivery-planning/user-stories/README.md`.
- If a story disagrees with `mvp-local.md` or `docs/04-delivery-planning/delivery-plan.md`, those documents win until both are updated together.
- `src/` is the app. `spikes/ms0/` is throwaway MS-0 harness code. App source, `out/`, and the packaged app must not import or include `spikes/ms0/`.
- User-facing copy is Vietnamese and lives in `src/shared/locales/vi.json`, read through `src/shared/i18n.ts`. Preload operations are the allow-list in `src/shared/operations.ts`.
- Frozen identity is `appId` `app.carouselstudio.desktop` and product name `Carousel Studio` in `src/shared/identity.ts`. Do not rename either string.
- If `node_modules` is missing, run `npm ci` before tests or typecheck. Node.js 22.13 or later is required.
- Do not start `npm run dev`, `npm run open`, `electron-vite preview`, or any other watcher or Electron window unless the story requires a bounded launch check that exits.
- Automated tests use fake Anthropic and OpenAI responses. Style-research tests use fixture attached posts. Do not call a paid provider, Douyin, TikTok, or RedNote API.
- Do not read, print, copy, or search `.env` files. API keys, lock images, and image bytes never enter git, logs, or the renderer.
- Do not commit `spikes/ms0/locks/`, `spikes/ms0/output/`, `.env`, `*.pem`, or image bytes.
