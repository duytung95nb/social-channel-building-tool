# US-04 — Script and render spike

| | |
| --- | --- |
| ID | US-04 |
| Order | 5 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-04 |
| Coding | Required, throwaway |
| Depends on | US-01, US-02, US-03; US-05 before the paid image batch |
| Blocks | US-06 |
| Gate | OD-16 before any paid batch. Request fixtures against the studio accounts and record model id, size, and reference limits. Do not assume the design's verified limits match the studio project. |
| Traces | FR-07, SD-21, SD-22, SD-23 |

## Story

As an engineer, I want a headless harness that turns fixture briefs into script JSON and 1080×1920 JPEG contact sheets, so we learn whether the default models hold pack, face, and Vietnamese on-slide text before any review UI exists.

## Done when

The harness reads keys from the environment. The script call requests structured JSON (`caption`, `slides[]` with `text`, `visual`, `imagePrompt`), rejects a slide count outside 2–20, and may make one repair call with the validation error. The render call uses `POST /v1/images/edits` with at most 16 reference images, requests `1152x2048`, and writes a `1080x1920` JPEG. Output for the VAL-03 and VAL-04 runs is on disk for US-06. Nothing under `spikes/ms0/` is imported by app source.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-04).
Read the pipeline paragraphs in docs/03-solution-design/mvp-local.md (script step, render step, SD-21, SD-22, SD-23) and WB-04 in the delivery plan.

Build a headless harness in spikes/ms0/ only. It loads prompt template v1 and the versioned model config from US-03, reads ANTHROPIC_API_KEY and OPENAI_API_KEY from the environment, and reads briefs and lock images from US-05.

Script: Anthropic Messages API, structured JSON caption plus slides[] {text, visual, imagePrompt}. Reject fewer than 2 or more than 20 slides. One repair call may include the validator error. Render: one OpenAI /v1/images/edits call per slide, at most 16 references, request 1152x2048, downscale to 1080x1920 JPEG. On-slide Vietnamese text comes from the image model. Do not draw a text overlay. Do not anchor later slides on slide 1.

Stop before the paid batch until OD-16 is an SD entry. If the studio account's model, size, or reference limit differs, change the config and record the SD entry. Do not put this code on a path the Electron app can import.
```

## Coding plan

1. Resolve OD-16 with a single cheap request per provider against the studio keys. Record the answer in `mvp-local.md` before the batch.
2. Implement JSON parse, the 2–20 guard, and one repair attempt as pure functions with fixture tests. No live call in those tests.
3. Implement the resize to 1080×1920 JPEG and test it on a local fixture image.
4. Wire the live script command and the live render command. Print latency and byte size per image for VAL-04.
5. Run script on all 20 briefs. Run images for 3 products × 3 characters as the delivery plan's contact sheets. Keys stay in the environment.
