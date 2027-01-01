# US-51 — Style-research downloaded-post spike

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
| Traces | D-43, D-45, D-50, D-55, FR-54, FR-57, FR-58, FR-61, SD-35, SD-40, SD-44, SD-51, VAL-17 |

## Story

As an engineer, I want a throwaway harness that attaches fixture downloaded posts and writes one style prompt per attached post with a low-cost model, so the attach and prompt-writing path is proven or recorded as failed before MS-9 builds the research UI.

## Done when

The harness lives under `spikes/ms0/` and is not imported by app source. The harness attaches fixture clips or carousels. Three attached posts write 3 prompts, not one blended prompt. Four attached posts write 4 prompts and are not rejected for post count (D-55). A run with no attached post writes no prompt. A URL alone attaches nothing. Each attached post gets its own style-prompt call. The style-prompt call uses `claude-haiku-5-5` and the studio Anthropic key from the environment. It does not use `claude-sonnet-5-5`, `claude-opus-5-6`, `claude-fable-5-2`, or any image model. Each reply has the seven default criteria, each following the D-50 explanation and 200 to 300 words, or one repair then a recorded fail. The harness does not call a Douyin, TikTok, or RedNote API and does not fetch a URL. It does not open TikTok or run VAL-18. If a fixture clip needs still frames, take them locally; do not bundle `ffmpeg` (SD-51). Output for US-52 is on disk. Automated tests use fixture posts and fake Anthropic. This spike must not run the old channel-pack, ranking, or 6-month path.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-51).
Read Flow G, SD-35, SD-40, SD-44, and VAL-17 in docs/03-solution-design/mvp-local.md, and FR-54, FR-57, FR-58, D-50, and D-55 in product-definition.md.

Build a throwaway harness under spikes/ms0/ only. Read ANTHROPIC_API_KEY from the environment. Use claude-haiku-5-5 for the style-prompt call. Do not call claude-sonnet-5-5 or any OpenAI image model. Do not change config/model-config.v1.json.

Attach fixture downloaded clips and carousels. Write one style prompt per attached post. Each prompt call receives that one post and the D-50 default criterion explanations. Do not blend attached posts. Do not cap the attached-post count. Do not name channels, rank posts, or apply a 6-month window. Do not scrape. Do not fetch a URL. Do not call a network API. Do not open TikTok. Do not invent a third-party vendor. Do not bundle ffmpeg. Do not put this code on a path the Electron app can import.
```

## Coding plan

1. Read SD-35. Use fixture attached posts. Do not call a network API. Do not fetch a URL.
2. Implement attach as a pure function with fixture tests. A URL alone attaches nothing. No live network or Anthropic call in those tests.
3. Implement the style-prompt call with `claude-haiku-5-5`, the seven default criteria and their D-50 explanations, the 200–300 word guard, and one repair. Write one prompt per attached post. Fake Anthropic in automated tests.
4. Run the live spike once: fixture attached posts, including a four-post run, one prompt write per attached post on the low-cost model. Keep keys in the environment. Write latency and the model id beside the output for US-52.
5. Leave the Electron app, **Nghiên cứu phong cách**, criteria editing, remake topic fill, and brief selection to MS-9. Do not reuse this harness in the app.
