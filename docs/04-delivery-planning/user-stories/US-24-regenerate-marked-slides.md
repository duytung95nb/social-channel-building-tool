# US-24 — Regenerate marked slides

| | |
| --- | --- |
| ID | US-24 |
| Order | 26 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-4 |
| Work | WB-41 |
| Coding | Required |
| Depends on | US-21, US-19 |
| Blocks | US-31 |
| Gate | — |
| Traces | FR-06, FR-10, FR-14, SD-18, D-51, SD-41 |

## Story

As an operator, I want to mark specific slides, give a reason, and regenerate only those slides, so the rest of the contact sheet stays as it was and the command is kept for a later lesson.

## Done when

**Tạo lại** requires a reason and accepts an optional note. `regenerateJob` takes `slideIndexes`, `reason`, `note`, and `expectedVersion`. It writes `regenerationCommands` in the same transaction, runs `rewrite-prompts` then render for the marked slides only, and uses the job snapshot. A marked slide the story still assigns the featured product or character to receives the matching lock images (D-51, SD-41). Unmarked slides do not change. The job goes **Regenerating** then **Needs review**. A new version file is stored. Tests: unmarked slide bytes unchanged, command row present, stale version conflicts.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-24).
Read regenerateJob, the regenerate run, and SD-18.

From the contact sheet, multi-select slides and submit Tạo lại with a required reason and optional note. Main process writes regenerationCommands and the state change in one transaction, then rewrite-prompts and render for those indexes only, using the job snapshot and job.models.rewritePrompts. A marked slide the story assigns the featured product or character to still receives the matching lock images (D-51). Do not rerender unmarked slides. Fake the provider and assert unmarked files are untouched.
```

## Coding plan

1. Selection UI on the contact sheet from US-21.
2. Transaction: command row plus state **Regenerating**.
3. Fake-provider test for a two-slide job with one index marked.
4. Store the new JPEG as the next version and point the contact sheet at it.
