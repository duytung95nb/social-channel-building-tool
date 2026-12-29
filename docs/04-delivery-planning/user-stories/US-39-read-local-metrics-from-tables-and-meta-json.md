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
| Traces | M7, M8, M10, M11, M14, M15, M16, M18, VAL-04 rerun |

## Story

As the product owner, I want queries that read M7, M8, M10, M11, M14, M15, M16, and M18 from the local database and `meta.json`, so sign-off uses the same definitions as the design.

## Done when

A documented command or script prints those metrics for one user-data folder. M7 is the absence of a paste step, checked by AC-01 rather than a counter. M8 compares `meta.json` product and character to `job.snapshot`. M15 reports snapshot origin `own` only. M18 is the AC-27 step-split check: prompt calls carry prompt-step lessons and render calls carry output-step lessons. The script does not upload metrics. VAL-04 is rerun on the release build with operators and written into the validation report; that rerun is evidence, not a new renderer feature.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-39).
Read the metric table in mvp-local.md §7.

Add a local read-only query that prints M8, M10, M11, M14, M15, M16, and M18 from studio.sqlite and meta.json. M7 is reported as a checklist pointer to AC-01, not as a fabricated count. M18 points at the AC-27 step-split evidence. No network. Document the command in implementation notes. Do not change job behavior.
```

## Coding plan

1. Implement the queries against the tables as shipped.
2. Point the command at a fixture user-data directory in a test.
3. Schedule the VAL-04 rerun on the release candidate with Trân and Trúc. Record their judgement separately from the metadata comparison.
