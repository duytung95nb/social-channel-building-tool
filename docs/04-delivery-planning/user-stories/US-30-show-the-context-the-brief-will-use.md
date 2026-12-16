# US-30 — Show the context the brief will use

| | |
| --- | --- |
| ID | US-30 |
| Order | 30 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-5 |
| Work | WB-51 |
| Coding | Required |
| Depends on | US-29, US-17 |
| Blocks | US-32 |
| Gate | OD-18 before implementing overflow. |
| Traces | FR-19, FR-44, SD-24, M15, AC-09 setup, AC-11 and AC-12 own-record halves |

## Story

As an operator, I want the brief to show "sẽ được dùng" as the patterns and lessons that will enter the prompt, so the preview, the snapshot, and the prompt are the same set.

## Done when

The OD-18 SD entry is implemented. The resolver is pure: this profile's pinned records first (up to 3), then newest unpinned, inside the token budget. The brief list, `job.snapshot`, and the prompt input are produced from that one result. Empty remains allowed. Tests cover pins first, newest-first, and the overflow cases named in the SD entry, including preview equals snapshot equals prompt input.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-30).
Read resolveBriefContext steps 3–5 and OD-18.

Stop until OD-18 is an SD entry. Implement that overflow rule in one pure resolver. The brief's "sẽ được dùng" list, the snapshot, and the prompt must be that same list. Pinned records of this profile first, then newest unpinned, within the budget the SD entry states. The 4,000-token combined budget in the design is a proposal until the SD entry confirms or replaces it. Test the overflow cases from the entry. Do not load the other operator's records.
```

## Coding plan

1. Record OD-18. Include pin overflow and tie breaks.
2. Replace the empty-list branch in US-17 with the resolver. Keep empty valid.
3. Tests listed above.
4. Snapshot `origin: own` and `pinned` for `meta.json`.
