# US-48 — Name and approve style channels

**Stale (D-45, 2026-12-29):** Product definition starts style research by attaching downloaded posts. This story must not be implemented until it is rewritten for that path. See D-45 in [`product-definition.md`](../../02-product-definition/product-definition.md).

| | |
| --- | --- |
| ID | US-48 |
| Order | 50 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-91 |
| Coding | Required |
| Depends on | US-47, US-53, US-54, US-16, US-52 |
| Blocks | US-49 |
| Gate | — |
| Traces | FR-54, FR-55, FR-56, D-38, D-42, D-43, SD-32, SD-33, SD-34, AC-28 |

## Story

As an operator, I want to pick a network, enter a short style request, name up to 10 channels with follower counts, and approve the ones worth learning from, so research starts only on channels I chose.

## Done when

**Nghiên cứu phong cách** accepts a network and a short request, and rejects an empty request or a missing network. The operator can add at most 10 channels with identity, follower count, and a match reason. An eleventh channel is rejected. Approval is required before any post attach. Unapproved channels are not processed. The studio does not list channels from a network. Tests: empty request, missing network, ten-row cap, approval gate.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-48).
Read Flow G, SD-32, SD-33, and SD-34 in docs/03-solution-design/mvp-local.md.

Implement startStyleResearch, addStyleChannels, and approveStyleChannels in the main process and the Nghiên cứu phong cách screen. Do not attach posts in this story. Do not call a network API. Do not invent a vendor.
```

## Coding plan

1. Stop until US-52 and US-54 are Done and SD-33 and SD-34 are recorded in `mvp-local.md`.
2. Add `styleResearchRuns` and the request / name / approve operations.
3. Build the Vietnamese research screen with a network picker.
4. Test empty request, missing network, the ten-row cap, and that attach does not start before approval.
