# US-49 — Attach viral posts and store post styles

**Stale (D-45, 2026-12-29):** Product definition now attaches downloaded posts and writes one style prompt per attached post. This story still describes ranking, the 3-post keep, the 6-month window, and per-channel regenerate. See D-45 in [`product-definition.md`](../../02-product-definition/product-definition.md).

| | |
| --- | --- |
| ID | US-49 |
| Order | 51 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-92, WB-93 |
| Coding | Required |
| Depends on | US-48, US-13, US-20, US-52, US-54 |
| Blocks | US-50 |
| Gate | VAL-17 |
| Traces | FR-57–FR-61, FR-46, D-38, D-39, D-41, D-42, D-43, Q-24, SD-32, SD-33, SD-34, AC-28 |

## Story

As an operator, I want to attach each approved channel’s candidate clips and carousels and have the studio turn each kept post into its own stored style prompt, so I can reuse that post’s look without pasting posts into another tool.

## Done when

For each approved channel the operator attaches candidate posts with publish date and D-39 metrics. The app keeps up to 3 attached posts published in the previous 6 months, ranked by D-39, writes one style prompt for each kept post, and stores that prompt against the post. A channel with 3 kept posts stores 3 prompts, not one blended channel prompt. Default criteria are the seven D-38 names. Each criterion section is 200 to 300 words. Criteria can be edited in **Cài đặt**. Kept posts remain until the operator regenerates that channel’s kept set, which replaces the previous kept posts and their prompts. A URL alone attaches no post. Post styles store no reference frames. VAL-17 is recorded before merge. Tests: 6-month window, 3-post cap, ranking fixture, missing metric, URL-only attach, one prompt per kept post, word-count repair, regenerate replaces kept posts and their prompts.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-49).
Read SD-32, SD-33, SD-34, D-39, D-41, D-42, D-43, FR-57–FR-61, and VAL-17 in mvp-local.md and product-definition.md. Stop if the MS-0 VAL-17 harness result is not recorded.

Attach local posts only for approved channels. Do not fetch a URL. Do not call a network API. Keep only posts published in the previous 6 months. Rank by views, then engagement rate by views, then shares, and keep the top 3. On Douyin, play count is views and digg count is likes when those are the names the operator copied. Keep each post under style-research/{styleId}/ until the operator regenerates that channel’s kept set. Write one style prompt per kept post with Claude using the studio Anthropic key and the SD-21 script default, unless a later SD entry changes that default. Each call receives that one post’s frames and caption. Do not blend a channel’s kept posts into one prompt. The US-51 spike used claude-haiku-5-5 only to save spike spend. Do not save posts as catalog images.
```

## Coding plan

1. Stop until US-52 and US-54 are Done and the MS-0 VAL-17 harness result is recorded.
2. Attach, rank, and keep posts for approved channels.
3. Write and store one style prompt per kept post; add criteria editing and channel regenerate.
4. Test the 6-month window, the 3-post cap, D-39 ranking, a missing metric, a URL-only attach, one prompt per kept post, the 200–300 word rule, and that regenerate replaces kept posts and their prompts.
