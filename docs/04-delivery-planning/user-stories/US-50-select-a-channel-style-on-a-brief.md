# US-50 — Select a channel style on a brief

| | |
| --- | --- |
| ID | US-50 |
| Order | 50 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-94 |
| Coding | Required |
| Depends on | US-49, US-17 |
| Blocks | US-38 |
| Gate | — |
| Traces | FR-04, FR-05, FR-60, Q-22, SD-32, AC-28 |

## Story

As an operator, I want to select a stored channel style prompt on a brief, so that prompt becomes the brief’s style only when I choose it.

## Done when

**Brief mới** lists stored channel styles with the operator’s other styles. A default brief does not apply a channel style. After the operator selects one, that brief snapshots its prompt sections as the style. The next default brief returns to the ordinary style unless it selects again. Tests: unselected channel style absent from the snapshot; selected channel style present.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-50).
Read Q-22, FR-04, FR-05, and resolveBriefContext in mvp-local.md.

Add stored channel styles to the brief style picker. Apply a channel style only when brief.styleId names it. Do not make a channel style the default. Snapshot the selected prompt sections with the job.
```

## Coding plan

1. List `kind: channel` styles in the brief picker.
2. Resolve a selected channel style into the job snapshot.
3. Test that an unselected channel style is not applied, and that a selected one is.
