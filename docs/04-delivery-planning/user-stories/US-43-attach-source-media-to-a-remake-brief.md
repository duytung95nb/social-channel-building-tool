# US-43 — Attach source media to a remake brief

| | |
| --- | --- |
| ID | US-43 |
| Order | 45 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-8 |
| Work | WB-81 |
| Coding | Required |
| Depends on | US-42, US-17 |
| Blocks | US-44, US-45 |
| Gate | — |
| Traces | FR-48, FR-51, FR-62, FR-63, NG7, NFR-01, D-35, D-36, D-48, D-49, D-53, D-54, SD-30, SD-38, SD-43, SD-45, C14 |

## Story

As an operator, I want a remake brief to take carousel slides I already saved, including slides from another social channel, one product, one character, and one visual style, so a remake starts from files I attached and never from a network fetch.

## Done when

`attachRemakeSource` copies local png/jpeg/webp files through the main-process picker, including slides the operator saved from another social channel (D-54). A remake brief rejects a missing source, a video file, a non-carousel format, a source above the 35-slide remake ceiling (**assumption** in Flow F), or a missing product, character, or style. The original-brief 2–20 guard does not apply to a remake source (SD-45). Files land in `jobs/{jobId}/source/`. A pasted URL is stored as text and is not fetched. The brief has no rights-confirmation field (D-53). When the studio has already written a style prompt from that input carousel, the remake brief topic is filled from the carousel in Vietnamese (NFR-01). The operator can change the filled topic before the remake continues. In approval mode, that filled topic is an approval stop (FR-63). A remake whose source carousel has no stored topic waits for a topic. Catalog, pattern, and lesson records still have no frame upload. Slides the studio extracted for style research are not remake source until Q-27 is answered; until then the operator attaches the files (FR-51). Tests: missing source rejected, URL-only brief does not download, video file rejected, source above 35 slides rejected, filled Vietnamese topic shown when a carousel style prompt exists, missing topic waits, approval-mode topic wait, no rights-confirmation control is shown, extracted research slides are not offered as remake source.

## Coding prompt

```text
This is MVP carousel remake work (US-43). Read docs/04-delivery-planning/user-stories/README.md and SD-30 / SD-38 / Flow F in docs/03-solution-design/mvp-local.md.
Read D-36, D-48, D-53, D-54, FR-48, FR-51, FR-62, NG7, SD-43.
Keep the Phase 1 safety rules: no TCP port, Vietnamese copy, no secrets in git or logs, fake providers in automated tests.

Build attachRemakeSource and the remake brief: local source slides, including slides saved from another social channel, one product, one character, one visual style, optional source link and pattern note. Do not add a rights-confirmation step. When a style prompt has already been written from that carousel, fill the remake topic from the carousel in Vietnamese. In approval mode, wait so the operator can change that filled topic. Reject a source above 35 slides. Do not apply the original-brief 2–20 guard to a remake source. Store the files as job inputs under jobs/{jobId}/source/. Never fetch Douyin, TikTok, RedNote, or the pasted URL. Do not offer extracted style-research slides as remake source until Q-27 is answered. Reject video files. Do not generate slides in this story.
```

## Coding plan

1. Stop until US-42 and US-17 are Done.
2. Add `attachRemakeSource` and remake fields on `submitJob`, following SD-30, SD-38, and SD-43. Do not add a rights-confirmation field.
3. Keep pattern, lesson, and catalog records free of source frames.
4. Test rejection, attach from another-channel files, topic fill, the absence of a fetch, and the absence of a rights-confirmation control.
5. Leave generation to US-44.
