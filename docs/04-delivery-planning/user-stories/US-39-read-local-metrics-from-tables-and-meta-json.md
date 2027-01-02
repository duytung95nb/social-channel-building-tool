# US-39 — Read local metrics from tables and `meta.json`

| | |
| --- | --- |
| ID | US-39 |
| Order | 40 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-7 |
| Work | WB-71 |
| Coding | Required |
| Depends on | US-20, US-22 |
| Blocks | US-41 |
| Gate | — |
| Traces | M7, M8, M10, M11, M14, M15, M16, M17, M18, M19, M20, D-51, D-50, D-55, D-56, VAL-04 rerun |

## Story

As the product owner, I want queries that read M7, M8, M10, M11, M14, M15, M16, M17, M18, M19, and M20 from the local database and `meta.json`, so sign-off uses the same definitions as the design.

## Done when

A documented command or script prints those metrics for one user-data folder. M7 is the absence of a paste step, checked by AC-01 rather than a counter. M8 compares `meta.json` product and character to `job.snapshot`. Sampled slides that show the pair match that snapshot (D-51). M11 counts carousel regenerate, drop, and send-back reasons from the FR-14 list. A style-research drop reason is optional (SD-47). M15 reports snapshot origin `own` only. M17 compares accepted remake metadata to the snapshot and points at the AC-25 operator review that the source pair is gone. M18 is the AC-27 step-split check: prompt calls carry prompt-step lessons and render calls carry output-step lessons. M19 reports completed style-research runs that stored one prompt per attached post, including a four-post run, with each criterion in 200 to 300 words (D-50, D-55, AC-28). M20 reports `researchLinks` rows that reached `extracted`, over listed links that extraction attempted. M20 is tracked only and has no target until VAL-18. If the TikTok route is not in the build, M20 is reported as not applicable. The script does not upload metrics. VAL-04 is rerun on the release build with operators and written into the validation report; that rerun is evidence, not a new renderer feature.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-39).
Read the metric table in mvp-local.md §7.

Add a local read-only query that prints M8, M10, M11, M14, M15, M16, M17, M18, M19, and M20 from studio.sqlite and meta.json. M7 is reported as a checklist pointer to AC-01, not as a fabricated count. M8 includes the D-51 snapshot comparison. M17 points at AC-25 remake metadata. M18 points at the AC-27 step-split evidence. M19 counts one prompt per attached post, including a four-post run. M20 counts extracted research links over attempted links, or reports not applicable if that table is absent. No network. Document the command in implementation notes. Do not change job behavior.
```

## Coding plan

1. Implement the queries against the tables as shipped.
2. Point the command at a fixture user-data directory in a test.
3. Schedule the VAL-04 rerun on the release candidate with Trân and Trúc. Record their judgement separately from the metadata comparison.
