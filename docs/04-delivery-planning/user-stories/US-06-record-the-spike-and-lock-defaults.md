# US-06 — Record the spike and lock defaults

| | |
| --- | --- |
| ID | US-06 |
| Order | 6 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-06 |
| Coding | None |
| Depends on | US-04, US-05, operator review |
| Blocks | US-17, US-19 |
| Gate | — |
| Traces | VAL-03, VAL-04, OD-14, OD-15, OD-16, OD-17, DP-03 |

## Story

As the product owner, I want VAL-03 and VAL-04 written down and the model defaults either accepted or replaced, so MS-3 builds the pipeline against evidence rather than the unverified design.

## Done when

`docs/06-validation/validation-report.md` records VAL-03 (20 briefs, valid JSON on the first attempt or after one repair) and VAL-04 (Trân and Trúc accept the contact sheets, or they reject them). OD-14, OD-15, OD-16, and OD-17 starting values are SD entries in `mvp-local.md`. DP-03 records keep defaults, change model or quality, or revisit image-rendered text (SD-22). On 2026-12-24 gitignored `spikes/ms0/output/` and `spikes/ms0/locks/` were absent from this checkout, so contact-sheet review needs those artifacts restored or regenerated first. Command wall clock for the US-04 batch is in [iteration-report.md](../../08-measurement-iteration/iteration-report.md); per-call latency and JPEG size were not recovered.

## Coding prompt

None.

## Coding plan

No code. Write the evidence. If DP-03 changes the defaults, update the US-03 config and stop. US-19 consumes the accepted config and does not reuse harness modules.
