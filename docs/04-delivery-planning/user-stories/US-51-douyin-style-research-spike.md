# US-51 — Douyin style-research spike

| | |
| --- | --- |
| ID | US-51 |
| Order | 6 |
| Status | In Progress |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-07 |
| Coding | Required, throwaway |
| Depends on | US-01, US-02, US-47 |
| Blocks | US-52 |
| Gate | — |
| Traces | D-38, D-39, D-40, D-41, FR-54–FR-58, FR-61, SD-32, OD-30, VAL-17, DEP-06 |

## Story

As an engineer, I want a throwaway harness that tries one Douyin style-research request, lists matching channels, keeps each approved channel’s viral posts, and writes a style prompt with a low-cost model, so OD-30 and the prompt-writing path are proven or recorded as failed before MS-9 builds the research UI.

## Done when

The harness lives under `spikes/ms0/` and is not imported by app source. One short request such as “top trending in tooth brush marketing now” either lists up to 10 Douyin channels with identity, follower count, and a match reason, or records why that list cannot be obtained. After a human names two approved channels, the harness keeps at most 3 obtainable clips or carousels per channel from the previous 6 months, ranked by D-39, or records the shortfall. The style-prompt call uses `claude-haiku-5-5` and the studio Anthropic key from the environment. It does not use `claude-sonnet-5-5`, `claude-opus-5-6`, `claude-fable-5-2`, or any image model. The reply has the seven default criteria, each 200 to 300 words, or one repair then a recorded fail. A missing permitted Douyin path is a recorded fail, not scraping or an invented vendor. Output for US-52 is on disk. Automated tests fake Douyin and Anthropic.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-51).
Read Flow G, SD-32, OD-30, and VAL-17 in docs/03-solution-design/mvp-local.md, and FR-54–FR-58 in product-definition.md.

Build a throwaway harness under spikes/ms0/ only. Read ANTHROPIC_API_KEY from the environment. Use claude-haiku-5-5 for the style-prompt call. Do not call claude-sonnet-5-5 or any OpenAI image model. Do not change config/model-config.v1.json.

Run one request, list up to 10 Douyin channels, wait for two named approvals, keep at most 3 posts per approved channel from the previous 6 months ranked by D-39, and write one style prompt per approved channel. Stop and record a fail if no permitted Douyin access path can list channels, read follower counts, and obtain those posts. Do not scrape. Do not invent a third-party vendor. Do not put this code on a path the Electron app can import.
```

## Coding plan

1. Read OD-30. If no permitted access path is named, try only documented official Douyin Open Platform calls. If those cannot list other channels with follower counts or obtain another channel’s posts, write the fail evidence and stop. Do not scrape.
2. Implement channel-list, approval, 6-month window, 3-post cap, and D-39 ranking as pure functions with fixture tests. No live Douyin or Anthropic call in those tests.
3. Implement the style-prompt call with `claude-haiku-5-5`, the seven default criteria, the 200–300 word guard, and one repair. Fake Anthropic in automated tests.
4. Run the live spike once: one request, two approved channels, prompt writes on the low-cost model. Keep keys in the environment. Write latency and the model id beside the output for US-52.
5. Leave the Electron app, **Nghiên cứu phong cách**, and brief selection to MS-9. Do not reuse this harness in the app.
