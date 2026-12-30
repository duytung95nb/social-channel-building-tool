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
| Blocks | US-50 |
| Gate | VAL-17 |
| Traces | FR-58–FR-63, FR-46, D-43, D-45, D-46, D-48, D-49, D-50, D-55, Q-24, SD-35, SD-36, SD-38, SD-39, SD-40, SD-44, AC-28, AC-29, AC-31, AC-32 |

## Story

As an operator, I want the studio to turn each attached post into its own stored style prompt, and to let me adjust the criteria, so I can reuse that post’s look without pasting posts into another tool.

## Done when

The app writes one style prompt for each attached post and stores that prompt against the post. Three attached posts store 3 prompts, not one blended prompt. Four attached posts store 4 prompts and are not rejected for post count (D-55). Default criteria are the seven D-38 names, each with the D-50 explanation until the operator changes it (SD-40). The operator can add, remove, and update those criteria from their own knowledge. Each criterion section is 200 to 300 words. When the attached post is a carousel, writing that style prompt also fills the remake brief topic from that carousel. A clip that is not a carousel does not fill a remake topic. In approval mode, the run waits for criteria approval before the style prompt is written, and waits again after the style prompt. Automatic mode continues without those intermediate stops. Kept posts remain until the operator regenerates that post’s style prompt, which replaces the previous prompt. A URL alone attaches no post. Post styles store no reference frames. VAL-17 is recorded before merge. Tests: URL-only attach, one prompt per attached post, four-post run stores 4 prompts, default criteria use the D-50 explanations, criteria add/remove/update, word-count repair, carousel topic fill, clip does not fill a topic, approval waits, regenerate replaces that post’s prompt.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-49).
Read SD-35, SD-36, SD-38, SD-39, SD-40, SD-44, D-43, D-45, D-46, D-48, D-49, D-50, D-55, FR-58–FR-63, and VAL-17 in mvp-local.md and product-definition.md. Stop if the MS-0 VAL-17 harness result is not recorded.

Write one style prompt per attached post. Do not fetch a URL. Do not call a network API. Do not rank posts or apply a 6-month window. Do not cap the attached-post count. Keep each post under style-research/{styleId}/ until the operator regenerates that post’s style prompt. Write one style prompt per attached post with Claude using the studio Anthropic key and the SD-21 script default, unless a later SD entry changes that default. Each call receives that one post’s frames and caption. Until the operator changes a default criterion, that section follows the D-50 explanation. Do not blend attached posts into one prompt. Let the operator add, remove, and update criteria. When the attached post is a carousel, also write a topic from that carousel and fill the remake brief topic. Default run mode is approval. The US-51 spike used claude-haiku-5-5 only to save spike spend. Do not save posts as catalog images.
```

## Coding plan

1. Stop until US-52 is Done and the MS-0 VAL-17 harness result is recorded.
2. Write and store one style prompt per attached post.
3. Add criteria add/remove/update, carousel topic fill, approval waits, and per-post regenerate.
4. Test one prompt per attached post, a four-post run, the D-50 default explanations, the 200–300 word rule, criteria changes, topic fill, approval waits, and that regenerate replaces that post’s prompt.
