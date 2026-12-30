# US-30 — Show the context the brief will use

| | |
| --- | --- |
| ID | US-30 |
| Order | 32 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-5 |
| Work | WB-51 |
| Coding | Required |
| Depends on | US-29, US-17 |
| Blocks | US-32 |
| Gate | OD-18 before implementing overflow. |
| Traces | FR-19, FR-44, SD-24, SD-31, SD-37, M15, M18, D-37, D-47, AC-09 setup, AC-11, AC-12, AC-27, and AC-30 own-record halves |

## Story

As an operator, I want the brief to show "sẽ được dùng" as the patterns and lessons selected by default, so the preview and the snapshot match, and each generation step receives only the lessons for that step.

## Done when

The OD-18 SD entry is implemented. The resolver is pure: this profile's pinned records first (up to 3), then newest unpinned, inside the token budget. Saved lessons are selected by default. A lesson removed under US-29 is absent from that default set. The brief list and `job.snapshot` are produced from that one result. The script and rewrite-prompts calls receive only snapshot lessons with `step = prompt`. The render call receives only snapshot lessons with `step = output`. Empty remains allowed. Tests cover pins first, newest-first, the overflow cases named in the SD entry, default selection, a removed lesson absent from the default set, and the step split, including preview equals snapshot and each provider call equals that step's subset.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-30).
Read resolveBriefContext steps 3–5, OD-18, SD-31, and D-37.

Stop until OD-18 is an SD entry. Implement that overflow rule in one pure resolver. The brief's "sẽ được dùng" list and the snapshot must be that same selected set, with lessons selected by default. Prompt calls receive only prompt-step lessons. Render calls receive only output-step lessons. Pinned records of this profile first, then newest unpinned, within the budget the SD entry states. The 4,000-token combined budget in the design is a proposal until the SD entry confirms or replaces it. Test the overflow cases from the entry and the step split. Do not load the other operator's records.
```

## Coding plan

1. Record OD-18. Include pin overflow and tie breaks.
2. Replace the empty-list branch in US-17 with the resolver. Keep empty valid.
3. Tests listed above.
4. Snapshot `origin: own`, `pinned`, and lesson `step` for `meta.json`.
5. Wire script, rewrite-prompts, and render so each call reads only its step's lessons from the snapshot.
