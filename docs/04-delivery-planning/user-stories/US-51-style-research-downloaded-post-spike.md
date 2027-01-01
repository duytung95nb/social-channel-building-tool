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

The harness lives under `spikes/ms0/` and is not imported by app source. This spike stays on the attach-downloaded-posts route (SD-35). It does not open TikTok, keep a research list, extract a listed post, or run VAL-18.

The harness attaches fixture clips or carousels from local files. Carousel slides and clip frames are `png`, `jpeg`, or `webp`. A fixture clip may also be a local `mp4`, `mov`, or `webm` file. Three attached posts write 3 prompts, not one blended prompt. Four attached posts write 4 prompts and are not rejected for post count (D-55). A run with no attached post writes no prompt. On this attach route, a URL alone attaches nothing and is not fetched. Each attached post gets its own style-prompt call. That call receives that one post’s frames and caption, plus the seven default criteria and their D-50 explanations. It does not receive the other attached posts. A clip held as a video file is sent as still frames taken locally; the call does not send a native video file, and the harness does not bundle `ffmpeg` (SD-51). Chromium still-frame taking in the studio stays US-49 and VAL-18.

The style-prompt call uses `claude-haiku-5-5` and the studio Anthropic key from the environment. It does not use `claude-sonnet-5-5`, `claude-opus-5-6`, `claude-fable-5-2`, or any image model. Each reply has the seven default criteria, each following the D-50 explanation and 200 to 300 words, or one repair then a recorded fail. The harness does not call a Douyin, TikTok, or RedNote API. Output for US-52 is on disk, including whether each clip prompt write used still frames. Automated tests use fixture posts and fake Anthropic. This spike must not run the old channel-pack, ranking, or 6-month path.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-51).
Read Flow G, the style-research prompt step, SD-35, SD-40, SD-44, SD-51, and VAL-17 in docs/03-solution-design/mvp-local.md, and FR-54, FR-57, FR-58, D-50, and D-55 in product-definition.md.

Build a throwaway harness under spikes/ms0/ only. Read ANTHROPIC_API_KEY from the environment. Use claude-haiku-5-5 for the style-prompt call. Do not call claude-sonnet-5-5 or any OpenAI image model. Do not change config/model-config.v1.json.

Stay on the attach-downloaded-posts route. Attach fixture downloaded clips and carousels from local files. Write one style prompt per attached post. Each prompt call receives that one post’s frames and caption, plus the D-50 default criterion explanations. Do not send another attached post on that call. If a fixture clip is a video file, take still frames locally and send those frames; do not send the native video file. Do not bundle ffmpeg. Do not blend attached posts. Do not cap the attached-post count. Do not name channels, rank posts, or apply a 6-month window. Do not scrape. Do not fetch a URL. Do not call a network API. Do not open TikTok. Do not extract a listed post. Do not invent a third-party vendor. Do not put this code on a path the Electron app can import.
```

## Coding plan

1. Read SD-35, the style-research prompt step, and SD-51. Use fixture attached posts. Do not call a network API. Do not fetch a URL. Do not open TikTok or extract a listed post.
2. Implement attach as a pure function with fixture tests. A URL alone attaches nothing. Accept carousel slides and clip frames as `png`, `jpeg`, or `webp`, and a clip as `mp4`, `mov`, or `webm`. No live network or Anthropic call in those tests.
3. If a fixture clip is a video file, take still frames locally without bundling `ffmpeg`. Send those frames, not the video file. Leave Chromium still-frame taking in the studio to US-49 and VAL-18.
4. Implement the style-prompt call with `claude-haiku-5-5`, that one post’s frames and caption, the seven default criteria and their D-50 explanations, the 200–300 word guard, and one repair. Write one prompt per attached post. Fake Anthropic in automated tests.
5. Run the live spike once: fixture attached posts, including a four-post run and at least one clip, one prompt write per attached post on the low-cost model. Keep keys in the environment. Write latency, the model id, and whether each clip write used still frames beside the output for US-52.
6. Leave the Electron app, **Nghiên cứu phong cách**, criteria editing, remake topic fill, Chromium still frames, TikTok collection, and brief selection to later stories. Do not reuse this harness in the app.
