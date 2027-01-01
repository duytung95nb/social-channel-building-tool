# US-19 — Generate script and slides on the default path

| | |
| --- | --- |
| ID | US-19 |
| Order | 22 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-3 |
| Work | WB-32 |
| Coding | Required, new main-process code |
| Depends on | US-17, US-18, US-20, US-03, US-06 |
| Blocks | US-21, US-23, US-24, US-25, US-26 |
| Gate | OD-14 and OD-17 starting values before a real paid run. Fake-provider tests may proceed once those defaults are written as SD entries if the entry says what an uncertain outcome does. |
| Traces | FR-06, FR-07, FR-08, FR-63, D-21, D-49, D-51, SD-11, SD-21, SD-22, SD-23, SD-39, SD-41, SD-45, DG-6 |

## Story

As an operator, I want a submitted brief to become a script and then slide images without pasting a prompt into another tool, so the default approval path reaches a contact sheet after I approve the script.

## Done when

The default path is `generate` in the main process: script, then **Awaiting script approval**. **Duyệt** moves the job to **Generating slides** and renders every slide. It uses template v1 and the US-06 models. Until US-30 lands, empty lesson lists are valid. After US-30, script receives prompt-step lessons and render receives output-step lessons (D-37, SD-31). The script names which slides the story assigns the featured product and character to; those slides receive the matching lock images (D-51, SD-41). A slide whose story beat does not feature them is not required to show them. JSON validation, the original-brief 2–20 guard (SD-45), and repair match US-04's behavior, rewritten here. An original script with fewer than 2 or more than 20 slides is malformed. Product definition still sets no slide count (D-21). Render requests `1152x2048`, downscales to `1080x1920` JPEG, sends at most 16 references, and does not overlay text or anchor on slide 1. Each slide's file and SQLite version commit before the next paid call counts as committed. A per-job render cap uses the OD-17 starting value. Every provider call writes a `usageEvents` row. A default brief waits in **Awaiting script approval** and does not spend image calls until the operator approves. Tests use fake providers: schema failure then repair, resize dimensions, the default approval wait, and a checkpoint that a crash fixture can see. Five VAL-03 fixtures, including the non-hair-care packaged-product brief, pass through this pipeline when a real run is authorized. The harness is not imported.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-19).
Read pipeline runs, the script step, the render step, and D-49 in mvp-local.md §5. Read OD-14 and OD-17.

Write the generate run in the Electron main process. Do not import spikes/ms0. Load the job's snapshotted models and promptTemplateVersion. Script via Anthropic with the same JSON shape and original-brief 2–20 guard as the spike (SD-45), including repair inside the script component. Treat an original script outside 2–20 slides as malformed. The script names which slides the story assigns the featured product and character to (D-51). Default run mode is approval: after the script, wait in Awaiting script approval. Duyệt then renders each slide via OpenAI /v1/images/edits: max 16 references, request 1152x2048, save 1080x1920 JPEG under jobs/{jobId}/slides/{index}-v{version}.jpg. Slides the story assigns the pair to receive the matching lock images. Commit the file and the version row before the next slide's call is treated as committed. Write usageEvents for every call. Default path waits for script approval.

Fake the providers in tests, including a malformed JSON repair, the default approval wait, and a kill between file write and row commit. Follow the OD-14 SD entry for that gap. Do not run a paid job until OD-14 and OD-17 starting values are SD entries. Per-job render concurrency uses that OD-17 value. No text overlay and no anchor slide. Leave send-back and automatic mode to US-23.
```

## Coding plan

1. Confirm the US-06 SD entries for OD-14 and OD-17. Stop real calls if either is missing.
2. Port behavior by rewriting it: schema, original-brief 2–20 guard (SD-45), repair, resize. Share no modules with `spikes/ms0`.
3. Default path: script, wait for approval, then checkpoint order JPEG on disk, SQLite version, next call.
4. Fake-provider tests for repair, dimensions, usage row, the default approval wait, and the OD-14 interruption point.
5. When authorized, rerun 5 VAL-03 fixtures through the app, including the non-hair-care packaged-product brief. Record the result against AC-10's script half.
