# US-29 — Save and pin patterns and lessons

| | |
| --- | --- |
| ID | US-29 |
| Order | 29 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-5 |
| Work | WB-50 |
| Coding | Required |
| Depends on | US-15 |
| Blocks | US-30, US-31 |
| Gate | — |
| Traces | FR-18, FR-43, SD-24, NG6 |

## Story

As an operator, I want to save, edit, archive, and pin my own patterns and lessons, so the studio can reuse a hook or a correction without storing someone else's frames.

## Done when

Pattern fields are hook, story shape, visual style, product moment, and optional source link. Lesson fields are note and reason. No image upload exists on either. `pinRecord` allows at most 3 pins per table. Edit uses `expectedRevision` and `recordRevisions`. Archive works. A send-back does not create a lesson. Tests: the fourth pin is rejected, and no upload control exists.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-29).
Read Flow D, the patterns and lessons tables, and pinRecord in mvp-local.md.

Add pattern and lesson records to Thư viện, reusing US-15 revision rules. Pin at most 3 per table via pinRecord. Text and optional source URL only. Reject image bytes on these types. Do not auto-create a lesson from regenerationCommands. Do not fetch source URLs.
```

## Coding plan

1. Migrations for `patterns` and `lessons`.
2. Screens under **Thư viện** with **Ghim quan trọng**.
3. Tests for the pin cap and for an upload attempt on these types.
4. Leave the resolver and compose flow to US-30 and US-31.
