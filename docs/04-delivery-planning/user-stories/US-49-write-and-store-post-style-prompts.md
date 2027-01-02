# US-49 — Write and store post style prompts

| | |
| --- | --- |
| ID | US-49 |
| Order | 51 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-93 |
| Coding | Required |
| Depends on | US-48, US-13, US-20, US-52, US-54 |
| Blocks | US-50, US-40, US-60 |
| Gate | VAL-17. OD-33 before drop or retry of a research run that is still writing or waiting for approval. Failed-run drop and retry follow SD-47 and do not wait on OD-33. |
| Traces | FR-58–FR-63, FR-46, FR-14, FR-15, NFR-01, D-43, D-45, D-46, D-48, D-49, D-50, D-55, Q-24, SD-35, SD-36, SD-38, SD-39, SD-40, SD-44, SD-46, SD-47, SD-51, AC-28, AC-29, AC-31, AC-32 |

## Story

As an operator, I want the studio to turn each attached post into its own stored style prompt, and to let me adjust the criteria, so I can reuse that post’s look without pasting posts into another tool.

## Done when

The app writes one style prompt for each attached post and stores that prompt against the post. Three attached posts store 3 prompts, not one blended prompt. Four attached posts store 4 prompts and are not rejected for post count (D-55). Default criteria are the seven D-38 names, each with the D-50 explanation until the operator changes it (SD-40). The operator can add, remove, and update those criteria from their own knowledge, including from **Cài đặt**. Each criterion section is 200 to 300 words. When the attached post is a carousel, writing that style prompt also fills the remake brief topic from that carousel in Vietnamese (NFR-01). A clip that is not a carousel does not fill a remake topic. A clip held as a video file is sent as still frames taken on this computer by Chromium (SD-51). No `ffmpeg` is bundled. A clip Chromium cannot decode fails with a readable reason. Regenerating a prompt reads the kept files and does not fetch the post again. In approval mode, the run waits for criteria approval before the style prompt is written, and waits again after the style prompt. Automatic mode continues without those intermediate stops. Both keys must be present before a prompt write starts (FR-46). Each prompt write uses the studio Anthropic key and writes a `usageEvents` row. Prompt-write dispatch follows the Anthropic API rate limit and sits outside the eight carousel-job cap (SD-46). A research run can write while eight carousel jobs are in generation. 429s back off and retry. If the research run fails, it stays on **Hàng đợi**. The operator can **Thử lại** or **Bỏ** that failed run (SD-47). Retry restarts only the failed prompt writes; prompts already stored from finished posts stay. **Bỏ** asks the operator to confirm. A reason is optional free text, not the FR-14 list. Drop without confirmation does not complete. Dropping the failed run does not remove prompts already stored from finished posts of that run. Drop or retry while the run is still writing or waiting for approval stays unimplemented until OD-33 is an SD entry. Kept posts remain until the operator regenerates that post’s style prompt, which replaces the previous prompt. A URL alone attaches no post. Post styles store no reference frames. In-progress prompt writes checkpoint and resume like other paid steps. VAL-17 is recorded before merge. Tests: URL-only attach, one prompt per attached post, four-post run stores 4 prompts, default criteria use the D-50 explanations, criteria add/remove/update, word-count repair, carousel topic fill in Vietnamese, clip does not fill a topic, clip still frames taken without `ffmpeg`, approval waits, missing keys block the prompt write, regenerate replaces that post’s prompt, failed-run retry restarts only failed writes, failed-run drop needs confirmation, drop without confirmation does not complete.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-49).
Read SD-35, SD-36, SD-38, SD-39, SD-40, SD-44, SD-46, SD-47, D-43, D-45, D-46, D-48, D-49, D-50, D-55, FR-46, FR-58–FR-63, VAL-17, and OD-33 in mvp-local.md and product-definition.md. Stop if the MS-0 VAL-17 harness result is not recorded. Stop before implementing drop or retry of a research run that is still writing or waiting for approval, until OD-33 is an SD entry.

Write one style prompt per attached post. Do not fetch a URL. Do not call a network API. Do not extract a TikTok post in this story. Do not rank posts or apply a 6-month window. Do not cap the attached-post count. Keep each post under style-research/{styleId}/ until the operator regenerates that post’s style prompt. Write one style prompt per attached post with Claude using the studio Anthropic key and the SD-21 script default, unless a later SD entry changes that default. Each call receives that one post’s frames and caption. Take clip still frames with Chromium (SD-51). Do not bundle ffmpeg. Until the operator changes a default criterion, that section follows the D-50 explanation. Do not blend attached posts into one prompt. Let the operator add, remove, and update criteria. When the attached post is a carousel, also write a Vietnamese topic from that carousel and fill the remake brief topic. Default run mode is approval. Missing keys block the prompt write. Dispatch prompt writes against the Anthropic API rate limit, outside the eight carousel-job cap (SD-46). Write usageEvents for every prompt write. If the run fails, offer retry of the failed prompt writes and drop after confirmation with an optional free-text reason (SD-47). The US-51 spike used claude-haiku-5-5 only to save spike spend. Do not save posts as catalog images.
```

## Coding plan

1. Stop until US-52 is Done and the MS-0 VAL-17 harness result is recorded. Stop at OD-33 before drop or retry of an in-progress or waiting run.
2. Write and store one style prompt per attached post. Require both keys. Write `usageEvents`. Dispatch outside the eight carousel-job cap (SD-46).
3. Add criteria add/remove/update, Vietnamese carousel topic fill, approval waits, per-post regenerate, and failed-run retry and drop (SD-47).
4. Test one prompt per attached post, a four-post run, the D-50 default explanations, the 200–300 word rule, criteria changes, Vietnamese topic fill, approval waits, missing keys, regenerate replacing that post’s prompt, failed-run retry, and failed-run drop confirmation.
