# US-14 — Per-step model settings

| | |
| --- | --- |
| ID | US-14 |
| Order | 14 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-2 |
| Work | WB-21 |
| Coding | Required |
| Depends on | US-08, US-11, and the config from US-03 |
| Blocks | US-17 |
| Gate | — |
| Traces | SD-21, DG-7 |

## Story

As an operator, I want **Cài đặt** to show the model for script, prompt rewrite, and image, plus image quality, starting from the defaults US-06 accepted, so a change affects the next brief and not a job already running.

## Done when

`updateModelSettings` writes `profile.modelConfig` for `script`, `rewritePrompts`, `image`, and `imageQuality`. Defaults match the accepted US-03 file. The screen copies Vietnamese labels from the resource file. This story does not snapshot a job; US-17 copies the config onto the job at submit.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-14).
Read SD-21 and DG-7.

Add updateModelSettings on the preload. Persist the four fields on the profile. Prefill from the versioned model config accepted in US-06. Changing a setting does not walk existing jobs. Vietnamese labels in the resource file. No provider call.
```

## Coding plan

1. Extend `me` to return the current model config.
2. Validate the four fields against the allowed set recorded with US-06. If DP-03 replaced a default, the config file is the source.
3. Test that an update changes the profile row and leaves any existing job row untouched.
