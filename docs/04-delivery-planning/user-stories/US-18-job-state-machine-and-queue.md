# US-18 — Job state machine and queue

| | |
| --- | --- |
| ID | US-18 |
| Order | 19 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-3 |
| Work | WB-31 |
| Coding | Required |
| Depends on | US-08 |
| Blocks | US-17, US-19, US-28, US-48 |
| Gate | — |
| Traces | D-27, FR-01, FR-11, FR-54, mvp-local §4 |

## Story

As an operator, I want a queue of my jobs whose state changes only from the legal transitions, so a double click cannot accept or drop twice.

## Done when

The `jobs` table matches the identity columns and JSON fields in `mvp-local.md` §4. Transitions follow the state table there. **Briefed** is stored and shown only if run start fails. Every change is a conditional update on `(id, ownerId, version)` and a mismatch returns a conflict. **Hàng đợi** lists this profile’s jobs. Style-research runs join that queue in US-48 (FR-54). A later extracting run joins that same queue in US-60. `job-progress` events carry `jobId`, `state`, and `updatedAt`; the window refetches. Tests cover an illegal transition and a stale version.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-18).
Read the job state machine and jobs table in mvp-local.md §4, and job-progress in §5.

Implement the jobs migration, a pure transition function, and conditional updates on (id, ownerId, version). Emit job-progress from main. Hàng đợi lists jobs for this profile. Leave style-research run listing to US-48. Do not call providers and do not implement accept, drop, or regenerate buttons beyond what the state table needs for tests. Indexes: jobs (ownerId, state, updatedAt) and unique (ownerId, idempotencyKey).
```

## Coding plan

1. Write the transition table as data and test each row, including conflict.
2. Persist with the version check in the SQL predicate.
3. Add the queue screen and the refetch-on-event behavior.
4. Leave run execution to US-19.
