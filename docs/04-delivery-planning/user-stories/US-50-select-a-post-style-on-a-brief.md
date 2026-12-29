# US-50 — Select a post style on a brief

**Stale for D-45 traces (2026-12-29):** Brief selection of a stored post style prompt still holds (Q-22, D-43). This story still traces the channel-pack design and should be realigned after US-49 is rewritten. See D-45 in [`product-definition.md`](../../02-product-definition/product-definition.md).

| | |
| --- | --- |
| ID | US-50 |
| Order | 52 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-94 |
| Coding | Required |
| Depends on | US-49, US-17 |
| Blocks | US-38 |
| Gate | — |
| Traces | FR-04, FR-05, FR-60, Q-22, SD-32, SD-33, SD-34, D-42, D-43, AC-28 |

## Story

As an operator, I want to select a stored post style prompt on a brief, so that prompt becomes the brief’s style only when I choose it.

## Done when

**Brief mới** lists stored post style prompts with the operator’s other styles. A default brief does not apply a post style. After the operator selects one, that brief snapshots its prompt sections as the style. The next default brief returns to the ordinary style unless it selects again. Tests: unselected post style absent from the snapshot; selected post style present.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-50).
Read Q-22, D-43, FR-04, FR-05, SD-34, and resolveBriefContext in mvp-local.md.

Add stored post styles to the brief style picker. Apply a post style only when brief.styleId names it. Do not make a post style the default. Snapshot the selected prompt sections with the job.
```

## Coding plan

1. List `kind: post` styles in the brief picker.
2. Resolve a selected post style into the job snapshot.
3. Test that an unselected post style is not applied, and that a selected one is.
