# US-52 — Record the style-research spike

| | |
| --- | --- |
| ID | US-52 |
| Order | 8 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-08 |
| Coding | None |
| Depends on | US-51 |
| Blocks | US-48, US-49 |
| Gate | — |
| Traces | VAL-17, D-43, D-45, D-50, D-55, SD-35, SD-40, SD-44, SD-51, AC-28 |

## Story

As the product owner, I want the MS-0 style-research spike written down, so MS-9 builds post attach and per-post prompt storage against a recorded fixture result.

## Done when

`docs/06-validation/validation-report.md` records the US-51 harness result: the fixture attached posts used, one `claude-haiku-5-5` prompt write per attached post, whether each call received that one post’s frames and caption, whether a clip held as a video file was sent as still frames, whether each default criterion followed the D-50 explanation, and whether each default criterion landed in 200 to 300 words. Three attached posts record 3 prompt writes. Four attached posts record 4 prompt writes and are not rejected for post count (D-55). A run with no attached post records no prompt write. On the attach route, a URL alone attaches no post. A failed prompt write is a recorded fail, not a silent skip. App VAL-17, including brief selection, queue listing, Chromium still frames (SD-51), SD-46 dispatch, and SD-47 failed-run retry or drop, stays MS-9 work. VAL-18 stays MS-10 work and is not this write-up. The SD-21 app defaults are unchanged by this spike model. OD-30 stays resolved as SD-35 for the attach route.

## Coding prompt

None.

## Coding plan

No code. Write the evidence from the US-51 output. Do not invent scraping, a URL fetch, a TikTok extraction, a channel-pack path, or a vendor in the write-up. Do not change `config/model-config.v1.json`.
