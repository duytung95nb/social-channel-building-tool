# US-38 — Operator acceptance on both computers

**Stale for AC-28 (D-45, 2026-12-29):** Desktop acceptance now checks attach of downloaded posts and one style prompt per attached post. This story still traces the channel-pack AC-28 wording. See D-45 in [`product-definition.md`](../../02-product-definition/product-definition.md).

| | |
| --- | --- |
| ID | US-38 |
| Order | 42 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-7 |
| Work | WB-70 |
| Coding | None |
| Depends on | US-22, US-23, US-24, US-25, US-26, US-27, US-28, US-31, US-32, US-34, US-35, US-36, US-37, US-46, US-50 |
| Blocks | US-41 |
| Gate | — |
| Traces | D-30, D-36, D-37, D-38, D-41, D-42, D-43, AC-01–AC-14 local portions, AC-25, AC-27, AC-28, ED-6 |

## Story

As Trân or Trúc, I want to run the acceptance checklist on my own computer from the release candidate, so we know the local studio works on the systems that will use it.

## Done when

The local portions of AC-01–AC-14, AC-25, AC-27, and AC-28 are recorded on isolated profiles on macOS and Windows. Each deferred cross-operator clause is listed as deferred, not passed. Findings sit in the validation report, separate from metadata comparisons.

## Coding prompt

None.

## Coding plan

No code. Use the checklist in `mvp-local.md` (desktop acceptance checks, D-30–D-34, D-36, D-37, D-38, D-41, D-42, D-43, AC-25, AC-27, AC-28). Book operator time (ED-6) before calling the story started.
