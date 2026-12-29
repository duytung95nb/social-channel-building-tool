# US-54 — Record the per-post style-prompt design

| | |
| --- | --- |
| ID | US-54 |
| Order | 54 |
| Status | Done |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-90 |
| Coding | None |
| Depends on | US-53 |
| Blocks | US-48, US-49, US-50, US-51 |
| Gate | — |
| Traces | D-38, D-39, D-41, D-42, D-43, FR-54–FR-61, SD-32, SD-33, SD-34, AC-28, Q-21–Q-24 |

## Story

As the product owner, I want style research to store one style prompt per kept post, so later stories write, store, and select a post style without blending a channel’s kept posts.

## Done when

`docs/02-product-definition/product-definition.md` records D-43 and revises FR-58, FR-60, FR-61, and AC-28: from each kept post the studio writes one style prompt for that post, stores that prompt against the post, and applies it on a brief only when selected. `docs/03-solution-design/mvp-local.md` records SD-34 and Flow G for that per-post prompt. Done stories US-01–US-12, US-42, US-47, and US-53 are unchanged. Recorded 2026-12-29.

## Coding prompt

None.

## Coding plan

No code. The per-post prompt design is D-43 in `product-definition.md` and SD-34 in `mvp-local.md`. VAL-17 still records the attach, rank, prompt-write, and store result.
