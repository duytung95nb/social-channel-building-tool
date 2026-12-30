# US-46 — File an accepted remake

| | |
| --- | --- |
| ID | US-46 |
| Order | 48 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-8 |
| Work | WB-84 |
| Coding | Required |
| Depends on | US-44, US-22 |
| Blocks | US-38 |
| Gate | — |
| Traces | FR-51, FR-52, FR-53, AC-25, D-18, D-36, D-54, SD-30, SD-43 |

## Story

As an operator, I want an accepted carousel remake filed in my output as a new piece, so the folder holds the replacement slides and the record of the brief’s product, character, remake flag, and source link.

## Done when

Accept writes a new piece in this computer’s output folder. `meta.json` records product, character, format, creator, `remake: true`, and the source link when one was given. The accepted files are the new slides, not the source media, including source slides that came from another social channel (D-54). Tests: accepted carousel remake lists the pair and remake flag; source files are absent from the accepted piece.

## Coding prompt

```text
This is MVP carousel remake work (US-46). Read docs/04-delivery-planning/user-stories/README.md and SD-30 / Flow F in docs/03-solution-design/mvp-local.md.
Read D-36, FR-51, FR-52, FR-53, AC-25.

On accept, file the remake as a new piece. Write product, character, format, creator, remake: true, and optional source link. Do not copy source frames into the accepted piece. Do not change Done stories US-22 or US-32; extend filing in this story.
```

## Coding plan

1. Stop until US-44 and US-22 are Done.
2. Extend accept filing for a carousel remake without rewriting the original US-22 path.
3. Keep source media out of the accepted folder.
4. Test metadata and the absence of source files in the accepted piece.
