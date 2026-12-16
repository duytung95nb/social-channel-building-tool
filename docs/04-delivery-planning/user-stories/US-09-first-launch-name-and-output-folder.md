# US-09 — First launch: name and output folder

| | |
| --- | --- |
| ID | US-09 |
| Order | 11 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-1 |
| Work | WB-12 |
| Coding | Required |
| Depends on | US-08, US-11 |
| Blocks | US-12, US-22 |
| Gate | — |
| Traces | SD-16, D-32, AC-04 |

## Story

As an operator on a new install, I want to enter a display name and see whether the output folder is writable, so I know before I accept a carousel that this computer can store the piece.

## Done when

First launch asks for a display name and writes one `profile` row (`outputFolder` = `output/` inside user data). The main process creates `output/`, writes a probe file, and deletes it. **Kiểm tra lại** runs the probe again. Failure shows a readable Vietnamese error and blocks the happy path that would assume the folder works. A successful check is not treated as proof that a later accept can write (D-32). Tests cover probe success and probe failure.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-09).
Read Flow A steps for display name and output folder, SD-16, and D-32 in product-definition.md.

On first launch, collect a display name and create the profile row plus output/ under user data. Probe by writing and removing a file. Expose outputFolder on the preload to report status, recheck (Kiểm tra lại), and later open the folder. Show the Vietnamese failure from the string resource. Do not collect API keys in this story (US-13, after OD-15). Tests: probe success, probe failure with the folder made read-only or replaced by an unwritable path.
```

## Coding plan

1. Add `me` and `outputFolder` if US-07 only stubbed them.
2. Implement the probe in main. The renderer only displays status.
3. Test both outcomes.
4. Leave **Brief mới** disabled or absent until US-13. This story does not claim AC-13.
