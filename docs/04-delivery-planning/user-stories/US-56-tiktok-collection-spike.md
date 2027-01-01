# US-56 — TikTok collection spike

| | |
| --- | --- |
| ID | US-56 |
| Order | 56 |
| Status | Blocked |
| Blocked by | Q-26 as still recorded in `mvp-local.md`; the TikTok account that signs in is unnamed; D-60 and SD-49 still disagree on sign-in lifetime |
| Milestone | MS-10 |
| Work | WB-96 |
| Coding | Required, throwaway |
| Depends on | US-55, US-02 |
| Blocks | US-57 |
| Gate | Q-26. `mvp-local.md` still says do not build or spike this route until Q-26 is answered. Product-definition D-59 accepted the R11 risk and left the account unnamed. Stop until `mvp-local.md` records the current Q-26 answer and the named account. Stop until D-60 and SD-49 agree, or until `mvp-local.md` records which sign-in lifetime VAL-18 must test. OD-34 options are part of VAL-18; do not turn on the `cookieEncryption` fuse in this story. |
| Traces | D-56, D-57, D-58, FR-64–FR-68, NFR-10, NG15, SD-48–SD-51, VAL-18, Q-26, OD-34, R11, R12 |

## Story

As an engineer, I want a throwaway check that signs in to TikTok inside a studio window and extracts one photo post and one video post, so the research-window path is proven or recorded as failed before MS-10 builds the operator UI.

## Done when

The harness lives under `spikes/ms0/` or another throwaway folder and is not imported by app source. After the gates close, VAL-18 runs on macOS and Windows with the named account: sign in, including 2FA if the operators use it; test the sign-in lifetime `mvp-local.md` then records; extract one photo post and one video post; sign out. The write-up records where the post data is, which media hosts are used, which video encodings arrive, whether Chromium can take still frames (SD-51), which address forms the operators copy, including short share links, and what TikTok returns when it refuses. A refused sign-in or extraction is a recorded fail. The harness does not solve a captcha, copy request signing, change the browser identity, or rotate a proxy (NG15). It does not contact TikTok before the gates close. The 2027-01-01 local Electron check is not this spike.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-56).
Read Flow H, SD-48–SD-51, VAL-18, Q-26, OD-34, NG15, and the TikTok collection unhappy paths in docs/03-solution-design/mvp-local.md.
Stop until mvp-local.md records the current Q-26 answer and the named TikTok account. Stop until D-60 and SD-49 agree on sign-in lifetime, or until mvp-local.md records which lifetime this spike must test. Do not invent those answers.

Build a throwaway harness only. Open TikTok in an isolated window with no preload on TikTok’s view. Sign in with the named account. Extract one photo post and one video post through the persist:tiktok session. Do not solve a captcha, copy request signing, change the browser identity, or use a proxy. Do not bundle ffmpeg. Do not put this code on a path the Electron app can import. Do not enable the cookieEncryption fuse.
```

## Coding plan

1. Stop until the Gate row is closed in `mvp-local.md`. Do not contact TikTok before that.
2. Build the throwaway isolated window and session. Keep TikTok’s view free of the preload bridge.
3. Run VAL-18 on macOS and Windows with the named account. Record a refusal as a fail.
4. Leave the operator UI, research list, and style-prompt write to later stories. Do not reuse this harness in the app.
