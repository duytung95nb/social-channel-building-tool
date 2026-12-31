# Shared crew extensions

These rules extend the skill's shared crew card. They do not replace it.

- This repository is Carousel Studio. Phase 1 design is `docs/03-solution-design/mvp-local.md`.
- `src/` is the app. `spikes/ms0/` is throwaway MS-0 harness code.
- User-facing copy lives in `src/shared/locales/vi.json`, read through `src/shared/i18n.ts`. Preload operations are the allow-list in `src/shared/operations.ts`.
- Frozen identity is `appId` `app.carouselstudio.desktop` and product name `Carousel Studio` in `src/shared/identity.ts`.
- Node.js 22.13 or later is required. Install with `npm ci` when `node_modules` is missing.
- Style-research tests use fixture attached posts. Do not call a Douyin, TikTok, or RedNote API.
- Do not commit `spikes/ms0/locks/` or `spikes/ms0/output/`.
