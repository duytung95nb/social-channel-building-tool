# US-16 — Library screens

| | |
| --- | --- |
| ID | US-16 |
| Order | 18 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-2 |
| Work | WB-23 |
| Coding | Required |
| Depends on | US-15 |
| Blocks | US-17, US-48 |
| Gate | — |
| Traces | JTBD-2, FR-02, D-13, D-52, SD-42, AC-14 |

## Story

As an operator, I want **Thư viện** screens for packaged-good products, characters, and styles, so I can add a lock image, correct a record, and see that a revision was saved.

## Done when

Each list supports create, edit, and archive using US-15. A product form requires pack shot, label, and size; a save missing any of those is rejected (D-52, SD-42). The operator can save a packaged product whose type is not hair-care (D-13). A stale edit shows a conflict instead of a silent overwrite. The operator can see prior revisions. Strings are Vietnamese. Patterns and lessons are absent until US-29.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-16).
Read Flow C in mvp-local.md.

Build Thư viện screens for products, characters, and styles on top of the US-15 operations. A product form requires pack shot, label, and size (D-52). Allow a packaged product whose type is not hair-care (D-13). Show revision conflicts. Do not add patterns, lessons, pins, or briefs. Keyboard access for forms and visible focus. Images render only through the app protocol.
```

## Coding plan

1. Three list-and-detail flows sharing one record form pattern.
2. Surface `expectedRevision` conflicts in Vietnamese.
3. Manual check on the packaged app: create a packaged product with pack shot, label, and size, including one whose type is not hair-care, edit the name, archive it. Confirm a save missing pack, label, or size is rejected. This is the VAL-11 catalog companion only as far as AC-14's local half needs a stored style later; full AC-14 is US-17 plus this screen.
