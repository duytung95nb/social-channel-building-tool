# US-29 — Save and pin patterns and lessons

| | |
| --- | --- |
| ID | US-29 |
| Order | 31 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-5 |
| Work | WB-50 |
| Coding | Required |
| Depends on | US-15 |
| Blocks | US-30, US-31 |
| Gate | — |
| Traces | FR-18, FR-43, SD-24, SD-31, SD-37, NG6, D-37, D-47 |

## Story

As an operator, I want to add, update, remove, archive, and pin my own patterns and lessons, including a lesson step and a note of what was done correctly, so the studio can reuse a hook or a successful practice without storing someone else's frames.

## Done when

The operator can add an approved creative pattern (FR-18). Pattern fields are hook, story shape, visual style, product moment, and optional source link. Lesson fields are note, reason, and required step (`prompt` or `output`). The note can record what was done correctly for that step. A save with no step is rejected. The operator can add, update, and remove lessons they created. A removed lesson is absent from later default briefs. Jobs already briefed keep the lesson snapshot they captured. No image upload exists on either. `pinRecord` allows at most 3 pins per table. Edit uses `expectedRevision` and `recordRevisions`. Archive works. A send-back or accept does not create a lesson. Tests: the fourth pin is rejected, a missing step is rejected, a removed lesson is absent from a later default brief, and no upload control exists.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-29).
Read Flow D, the patterns and lessons tables, pinRecord, removeRecord, SD-31, SD-37, D-37, and D-47 in mvp-local.md and product-definition.md.

Add pattern and lesson records to Thư viện, reusing US-15 revision rules. A lesson requires step `prompt` or `output` and can store a note of what was done correctly. The operator can add, update, and remove lessons they created. Pin at most 3 per table via pinRecord. Text and optional source URL only. Reject image bytes on these types. Do not auto-create a lesson from regenerationCommands or from accept. Do not fetch source URLs.
```

## Coding plan

1. Migrations for `patterns` and `lessons`, including required lesson `step`.
2. Screens under **Thư viện** with **Ghim quan trọng**, the lesson step, and lesson remove.
3. Tests for the pin cap, a missing step, lesson remove, and an upload attempt on these types.
4. Leave the resolver and compose flow to US-30 and US-31.
