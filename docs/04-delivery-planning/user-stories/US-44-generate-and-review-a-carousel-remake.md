# US-44 — Generate and review a carousel remake

| | |
| --- | --- |
| ID | US-44 |
| Order | 44 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-8 |
| Work | WB-82 |
| Coding | Required |
| Depends on | US-43, US-19, US-21 |
| Blocks | US-46 |
| Gate | OD-29, VAL-16 |
| Traces | FR-49, FR-52, G7, AC-25, D-36, SD-30 |

## Story

As an operator, I want a carousel remake to produce new slides in the source order, with my brief’s product and character in place of the source pair, so I can review a remake the same way I review an original carousel.

## Done when

VAL-16 has a recorded result and OD-29 is closed in `mvp-local.md`. A three-slide source remake yields a three-slide contact sheet. Each generation receives that source slide and the brief’s product and character snapshot. After US-30, the remake script call receives prompt-step lessons and each remake render receives output-step lessons (D-37). The operator can accept, regenerate marked slides, or drop. Until the checker exists, the operator rejects a remake that still shows the source pack or source face. Tests use fake provider responses. No prompt paste.

## Coding prompt

```text
This is MVP carousel remake work (US-44). Read docs/04-delivery-planning/user-stories/README.md and SD-30 in docs/03-solution-design/mvp-local.md.
Read D-36, FR-49, FR-52, AC-25.
Stop until OD-29 is recorded from VAL-16. Do not change Done Phase 1 stories.

Generate a carousel remake from the US-43 brief. Follow source slide count and order. Send the matching source slide plus the brief’s locks, within the 16-image limit. Present the contact sheet with accept, regenerate, and drop. Fake Anthropic and OpenAI in automated tests.
```

## Coding plan

1. Stop until US-42, US-43, US-19, and US-21 are Done, and until OD-29 / VAL-16 are recorded.
2. Add `prompts/carousel/remake.vi.md` and the remake script plus render path in SD-30.
3. Reuse the existing review actions.
4. Test slide count, source-slide references, snapshot locks, and review actions with fake providers.
5. Leave filing to US-46.
