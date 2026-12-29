# US-47 — Record the style-research design

| | |
| --- | --- |
| ID | US-47 |
| Order | 49 |
| Status | Done |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-90 |
| Coding | None |
| Depends on | — |
| Blocks | US-48, US-49, US-50, US-51 |
| Gate | — |
| Traces | D-38, D-39, D-40, D-41, FR-54–FR-61, SD-32, AC-28, Q-21–Q-24, OD-30 |

## Story

As the product owner, I want Douyin style research written into the MVP solution design, so later stories list channels, keep viral posts, and store a selectable channel style without inventing the access path.

## Done when

`docs/03-solution-design/mvp-local.md` records SD-32 and Flow G: short request, up to 10 Douyin channels, human approval, D-39 viral ranking, 3 most viral posts from the previous 6 months, stored channel style prompt, posts kept until regenerate, and brief selection only when the operator picks that style. Q-21–Q-24 are answered in the product definition. D-40 sets Douyin as the first network. D-41 sets the post count and the 6-month window. OD-30 and VAL-17 remain open. Done stories US-01–US-12 and US-42 are unchanged. Recorded 2026-12-29.

## Coding prompt

None.

## Coding plan

No code. The style-research design is SD-32 in `mvp-local.md`. OD-30 / VAL-17 still gate Douyin fetch.
