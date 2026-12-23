# US-03 — Prompt template v1 and model config

| | |
| --- | --- |
| ID | US-03 |
| Order | 3 |
| Status | Done |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-03 |
| Coding | Required |
| Depends on | US-02 |
| Blocks | US-04, US-14, US-19 |
| Gate | — |
| Traces | NFR-04, NG10, D-21, DG-7 |

## Story

As an operator, I want the carousel instruction written down as prompt template v1, so script generation carries the same duties as the studio SOP and a later job can name the version it used.

## Done when

`prompts/carousel/script.vi.md` exists. Trân or Trúc confirm it still requires a story about the topic, per-slide content and image, a consistent character and style, and safe-zone framing clear of TikTok's bottom caption and right-edge icons. A versioned model-config file records the SD-21 defaults: `claude-sonnet-5-5` for script and rewrite, `gpt-image-2.6-sunburst` at `quality: high` for render. The file has a version string a job can snapshot.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-03).
Read docs/01-ideation-discovery/CreateProductProcess.md and the script-step and SD-21 paragraphs in docs/03-solution-design/mvp-local.md.

Add prompts/carousel/script.vi.md as a structured Vietnamese system prompt for a TikTok carousel. Duties: story about the topic, per-slide content and image, consistent character and style, safe-zone framing. Do not set a product slide count. The 2–20 slide rule is a technical guard in US-04, not a line in the creative instruction.

Add one versioned JSON config for model ids and image quality, using the SD-21 defaults. Record its path in implementation notes. Do not call Anthropic or OpenAI. Ask operators to confirm the template matches the SOP duties before US-04 spends money.
```

## Coding plan

1. Draft `prompts/carousel/script.vi.md` from the SOP carousel instruction. Keep it a product instruction, not a JSON schema.
2. Add the model config with `version`, `script`, `rewritePrompts`, `image`, and `imageQuality`.
3. Operator accepted v1 as ok for now on 2026-12-23. Result is in `docs/06-validation/validation-report.md`. VAL-04 contact-sheet judgement by Trân and Trúc is still later.
4. Leave the app unwired. US-19 reads this version; it does not copy the text into a second unversioned string.
