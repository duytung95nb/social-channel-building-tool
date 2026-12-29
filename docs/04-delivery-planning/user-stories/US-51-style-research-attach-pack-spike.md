# US-51 — Style-research attach-pack spike

**Stale (D-45, 2026-12-29):** Product definition starts style research from downloaded posts the operator attaches. This spike must not run against the old channel-pack path. See D-45 in [`product-definition.md`](../../02-product-definition/product-definition.md).

| | |
| --- | --- |
| ID | US-51 |
| Order | 6 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-07 |
| Coding | Required, throwaway |
| Depends on | US-01, US-02, US-47, US-53, US-54 |
| Blocks | US-52 |
| Gate | — |
| Traces | D-38, D-39, D-41, D-42, D-43, FR-54–FR-58, FR-61, SD-32, SD-33, SD-34, VAL-17 |

## Story

As an engineer, I want a throwaway harness that takes one style-research request, ranks fixture attached posts for two approved channels, and writes one style prompt per kept post with a low-cost model, so the attach, rank, and prompt-writing path is proven or recorded as failed before MS-9 builds the research UI.

## Done when

The harness lives under `spikes/ms0/` and is not imported by app source. One short request such as “top trending in tooth brush marketing now” on a chosen network uses fixture named channels with identity, follower count, and a match reason. After a human names two approved channels, the harness keeps at most 3 fixture clips or carousels per channel from the previous 6 months, ranked by D-39, or records the shortfall. A URL alone attaches nothing. Each kept post gets its own style-prompt call. A channel with 3 kept posts writes 3 prompts, not one blended channel prompt. The style-prompt call uses `claude-haiku-5-5` and the studio Anthropic key from the environment. It does not use `claude-sonnet-5-5`, `claude-opus-5-6`, `claude-fable-5-2`, or any image model. Each reply has the seven default criteria, each 200 to 300 words, or one repair then a recorded fail. The harness does not call a Douyin, TikTok, or RedNote API and does not fetch a URL. Output for US-52 is on disk. Automated tests use fixture posts and fake Anthropic.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-51).
Read Flow G, SD-32, SD-33, SD-34, and VAL-17 in docs/03-solution-design/mvp-local.md, and FR-54–FR-58 in product-definition.md.

Build a throwaway harness under spikes/ms0/ only. Read ANTHROPIC_API_KEY from the environment. Use claude-haiku-5-5 for the style-prompt call. Do not call claude-sonnet-5-5 or any OpenAI image model. Do not change config/model-config.v1.json.

Run one request on a chosen network, use up to 10 fixture named channels, wait for two named approvals, keep at most 3 fixture attached posts per approved channel from the previous 6 months ranked by D-39, and write one style prompt per kept post. Each prompt call receives that one post. Do not blend a channel’s kept posts. Do not scrape. Do not fetch a URL. Do not call a network API. Do not invent a third-party vendor. Do not put this code on a path the Electron app can import.
```

## Coding plan

1. Read SD-33 and SD-34. Use fixture named channels and fixture attached posts. Do not call a network API. Do not fetch a URL.
2. Implement naming, approval, 6-month window, 3-post cap, and D-39 ranking as pure functions with fixture tests. No live network or Anthropic call in those tests.
3. Implement the style-prompt call with `claude-haiku-5-5`, the seven default criteria, the 200–300 word guard, and one repair. Write one prompt per kept post. Fake Anthropic in automated tests.
4. Run the live spike once: one request, two approved channels, fixture posts, one prompt write per kept post on the low-cost model. Keep keys in the environment. Write latency and the model id beside the output for US-52.
5. Leave the Electron app, **Nghiên cứu phong cách**, and brief selection to MS-9. Do not reuse this harness in the app.
