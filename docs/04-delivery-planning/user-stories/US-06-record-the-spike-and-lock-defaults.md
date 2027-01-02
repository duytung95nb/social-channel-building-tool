# US-06 — Record the spike and lock defaults

| | |
| --- | --- |
| ID | US-06 |
| Order | 7 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-06 |
| Coding | None |
| Depends on | US-04, US-05, operator review |
| Blocks | US-17, US-19 |
| Gate | — |
| Traces | VAL-03, VAL-04, OD-14, OD-15, OD-16, OD-17, DP-03, D-51, SD-45 |

## Story

As the product owner, I want VAL-03 and VAL-04 written down and the model defaults either accepted or replaced, so MS-3 builds the pipeline against evidence rather than the unverified design.

## Done when

`docs/06-validation/validation-report.md` records VAL-03 (20 briefs, valid JSON on the first attempt or after one repair) and VAL-04 (Trân and Trúc accept the contact sheets, or they reject them). Operator review of pack and face uses D-51: the featured product and character must match the brief on the slides the story places them on. A slide whose story beat does not feature them is not required to show them. OD-14, OD-15, OD-16, and OD-17 starting values are SD entries in `mvp-local.md`. DP-03 records keep defaults, change model or quality, or revisit image-rendered text (SD-22). On 2026-12-29 this checkout has the US-04 default-model artifacts under tracked `spikes/ms0/sample-execution/output/`: 20 VAL-03 scripts and 9 VAL-04 contact sheets. Operator review uses those sheets. Do not rerun the 72-slide `quality: high` batch. If a later plumbing check must call a provider again, the script call uses `claude-haiku-5-5` and any image call uses `gpt-image-2.6-sunburst` at `quality: low`; those cheap outputs do not replace VAL-04 judgement of the SD-21 defaults. Command wall clock for the US-04 batch is in [iteration-report.md](../../08-measurement-iteration/iteration-report.md). Per-call VAL-03 `latencyMs` is in the sample `run.json` files. Several reused VAL-04 slides still show `latencyMs` 0.

## Coding prompt

None.

## Coding plan

No code. Write the evidence from `spikes/ms0/sample-execution/output/`. If DP-03 changes the defaults, update the US-03 config and stop. US-19 consumes the accepted config and does not reuse harness modules. Do not spend another high-quality image batch for this review.
