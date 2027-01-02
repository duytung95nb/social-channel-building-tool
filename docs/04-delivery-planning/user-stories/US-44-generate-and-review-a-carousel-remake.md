# US-44 — Generate and review a carousel remake

| | |
| --- | --- |
| ID | US-44 |
| Order | 46 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-8 |
| Work | WB-82 |
| Coding | Required |
| Depends on | US-43, US-19, US-21 |
| Blocks | US-46 |
| Gate | OD-29, VAL-16 |
| Traces | FR-49, FR-52, FR-62, FR-63, G7, AC-25, AC-31, D-36, D-48, D-49, D-53, D-54, SD-30, SD-38, SD-43, SD-45 |

## Story

As an operator, I want a carousel remake to produce new slides in the source order, with my brief’s product and character in place of the source pair, so I can review a remake the same way I review an original carousel.

## Done when

VAL-16 has a recorded result and OD-29 is closed in `mvp-local.md`. A three-slide source remake yields a three-slide contact sheet. The remake follows the source slide count and order. The original-brief 2–20 guard does not apply (SD-45). Each generation receives that source slide and the brief’s product and character snapshot. The remake script uses the brief topic, including a topic filled under FR-62 when a style prompt was written from that carousel. That filled topic is Vietnamese (NFR-01). After US-30, the remake script call receives prompt-step lessons and each remake render receives output-step lessons (D-37). Default run mode is approval: the remake waits at a filled topic so the operator can change it, and waits after the script until the operator approves it (D-49, FR-63). The operator can accept, regenerate marked slides, or drop. Until the checker exists, the operator rejects a remake that still shows the source pack or source face. Source slides may have come from another social channel (D-54). The remake path still has no rights-confirmation step (D-53). Tests use fake provider responses. No prompt paste.

## Coding prompt

```text
This is MVP carousel remake work (US-44). Read docs/04-delivery-planning/user-stories/README.md and SD-30 in docs/03-solution-design/mvp-local.md.
Read D-36, D-53, D-54, FR-49, FR-52, AC-25, SD-43.
Stop until OD-29 is recorded from VAL-16. Do not change Done Phase 1 stories. Do not add a rights-confirmation step.

Generate a carousel remake from the US-43 brief. Follow source slide count and order. Do not apply the original-brief 2–20 guard. Use the brief topic, including a Vietnamese topic filled under FR-62. In approval mode, wait at that filled topic and again after the script. Send the matching source slide plus the brief’s locks, within the 16-image limit. Default run mode is approval. Present the contact sheet with accept, regenerate, and drop. Fake Anthropic and OpenAI in automated tests.
```

## Coding plan

1. Stop until US-42, US-43, US-19, and US-21 are Done, and until OD-29 / VAL-16 are recorded.
2. Add `prompts/carousel/remake.vi.md` and the remake script plus render path in SD-30.
3. Reuse the existing review actions.
4. Test slide count, source-slide references, snapshot locks, and review actions with fake providers.
5. Leave filing to US-46.
