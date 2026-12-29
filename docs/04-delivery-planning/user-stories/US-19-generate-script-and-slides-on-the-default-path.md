# US-19 — Generate script and slides on the default path

| | |
| --- | --- |
| ID | US-19 |
| Order | 20 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-3 |
| Work | WB-32 |
| Coding | Required, new main-process code |
| Depends on | US-17, US-18, US-20, US-03, US-06 |
| Blocks | US-21, US-23, US-24, US-25, US-26 |
| Gate | OD-14 and OD-17 starting values before a real paid run. Fake-provider tests may proceed once those defaults are written as SD entries if the entry says what an uncertain outcome does. |
| Traces | FR-07, FR-08 default path, SD-11, SD-21, SD-22, SD-23, DG-6 |

## Story

As an operator, I want a submitted brief to become a script and then slide images without pasting a prompt into another tool, so the default path reaches a contact sheet.

## Done when

The default path is `generate` in the main process: script, then **Generating slides**, then render every slide. It uses template v1 and the US-06 models. Until US-30 lands, empty lesson lists are valid. After US-30, script receives prompt-step lessons and render receives output-step lessons (D-37, SD-31). JSON validation, the 2–20 guard, and repair match US-04's behavior, rewritten here. Render requests `1152x2048`, downscales to `1080x1920` JPEG, sends at most 16 references, and does not overlay text or anchor on slide 1. Each slide's file and SQLite version commit before the next paid call counts as committed. A per-job render cap uses the OD-17 starting value. Every provider call writes a `usageEvents` row. Script approval is off, so the job does not stop in **Awaiting script approval**. Tests use fake providers: schema failure then repair, resize dimensions, and a checkpoint that a crash fixture can see. Five VAL-03 fixtures, including the non-hair-care brief, pass through this pipeline when a real run is authorized. The harness is not imported.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-19).
Read pipeline runs, the script step, and the render step in mvp-local.md §5. Read OD-14 and OD-17.

Write the generate run in the Electron main process. Do not import spikes/ms0. Load the job's snapshotted models and promptTemplateVersion. Script via Anthropic with the same JSON shape and 2–20 guard as the spike, including repair inside the script component. Then render each slide via OpenAI /v1/images/edits: max 16 references, request 1152x2048, save 1080x1920 JPEG under jobs/{jobId}/slides/{index}-v{version}.jpg. Commit the file and the version row before the next slide's call is treated as committed. Write usageEvents for every call. Default path does not wait for script approval.

Fake the providers in tests, including a malformed JSON repair and a kill between file write and row commit. Follow the OD-14 SD entry for that gap. Do not run a paid job until OD-14 and OD-17 starting values are SD entries. Per-job render concurrency uses that OD-17 value. No text overlay and no anchor slide.
```

## Coding plan

1. Confirm the US-06 SD entries for OD-14 and OD-17. Stop real calls if either is missing.
2. Port behavior by rewriting it: schema, guard, repair, resize. Share no modules with `spikes/ms0`.
3. Checkpoint order: JPEG on disk, then the SQLite version, then the next call.
4. Fake-provider tests for repair, dimensions, usage row, and the OD-14 interruption point.
5. When authorized, rerun 5 VAL-03 fixtures through the app, including the non-hair-care brief. Record the result against AC-10's script half.
