# US-48 — List and approve Douyin channels

| | |
| --- | --- |
| ID | US-48 |
| Order | 50 |
| Status | Blocked |
| Blocked by | OD-30 |
| Milestone | MS-9 |
| Work | WB-91 |
| Coding | Required |
| Depends on | US-47, US-16, US-52 |
| Blocks | US-49 |
| Gate | OD-30 |
| Traces | FR-54, FR-55, FR-56, D-38, D-40, SD-32, AC-28 |

## Story

As an operator, I want to enter a short Douyin style request, see up to 10 matching channels with follower counts, and approve the ones worth learning from, so research starts only on channels I chose.

## Done when

**Nghiên cứu phong cách** accepts a short request and rejects an empty one. The list shows at most 10 Douyin channels with identity, follower count, and a match reason, ranked by relevance then follower count. Approval is required before any post fetch. Unapproved channels are not processed. The access path is the one recorded for OD-30. Tests use a fake Douyin client: empty request, ten-row cap, approval gate.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-48).
Read Flow G, SD-32, and OD-30 in docs/03-solution-design/mvp-local.md. Stop if OD-30 is still open.

Implement startStyleResearch and approveStyleChannels in the main process and the Nghiên cứu phong cách screen. Do not fetch posts in this story. Do not invent a Douyin vendor. Tests use a fake channel-list client.
```

## Coding plan

1. Stop until US-52 is Done and OD-30 is recorded as an SD entry in `mvp-local.md`.
2. Add `styleResearchRuns` and the request / list / approve operations.
3. Build the Vietnamese research screen.
4. Test empty request, list cap, and that fetch does not start before approval.
