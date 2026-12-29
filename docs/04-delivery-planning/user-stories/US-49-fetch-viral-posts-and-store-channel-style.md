# US-49 — Fetch viral posts and store a channel style

| | |
| --- | --- |
| ID | US-49 |
| Order | 51 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-92, WB-93 |
| Coding | Required |
| Depends on | US-48, US-13, US-20, US-52 |
| Blocks | US-50 |
| Gate | OD-30, VAL-17 |
| Traces | FR-57–FR-61, FR-46, D-38, D-39, D-40, D-41, Q-24, SD-32, AC-28 |

## Story

As an operator, I want each approved channel’s most viral clips and carousels turned into a stored style prompt, so I can reuse that channel’s look without pasting posts into another tool.

## Done when

For each approved channel the app keeps up to 3 posts published in the previous 6 months, ranked by D-39, writes a style prompt whose default criteria are the seven D-38 names, and stores that prompt against the channel. Each criterion section is 200 to 300 words. Criteria can be edited in **Cài đặt**. Kept posts remain until **Tạo lại prompt**, which replaces both the prompt and the posts. Channel styles store no reference frames. VAL-17 is recorded before merge. Tests: 6-month window, 3-post cap, ranking fixture, word-count repair, regenerate replaces kept posts.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-49).
Read SD-32, D-39, D-41, FR-57–FR-61, and VAL-17 in mvp-local.md and product-definition.md. Stop if OD-30 is open or VAL-17 has no recorded result.

Fetch Douyin posts only for approved channels. Keep only posts published in the previous 6 months. Rank by views, then engagement rate by views, then shares, and keep the top 3. On Douyin, play count is views and digg count is likes when those are the names the access path returns. Keep posts under style-research/{styleId}/ until regenerate. Write the channel style with Claude using the studio Anthropic key and the SD-21 script default, unless a later SD entry changes that default. The US-51 spike used claude-haiku-5-5 only to save spike spend. Do not save posts as catalog images. Do not invent a Douyin vendor.
```

## Coding plan

1. Stop until OD-30 is closed and VAL-17 is recorded.
2. Fetch, rank, and keep posts for approved channels.
3. Write and store the channel style prompt; add criteria editing and regenerate.
4. Test the 6-month window, the 3-post cap, D-39 ranking, the 200–300 word rule, and that regenerate replaces kept posts.
