# US-55 — Record the TikTok research-window design

| | |
| --- | --- |
| ID | US-55 |
| Order | 55 |
| Status | Done |
| Blocked by | — |
| Milestone | MS-10 |
| Work | WB-95 |
| Coding | None |
| Depends on | — |
| Blocks | US-56, US-58, US-59, US-60 |
| Gate | — |
| Traces | D-56, D-57, D-58, FR-64–FR-68, NFR-10, AC-33, AC-34, SD-48–SD-51, VAL-18, Q-26, OD-34 |

## Story

As the product owner, I want the TikTok research window written into the MVP solution design, so later stories collect listed posts without inventing a browser, a fetch path, or a sign-in lifetime.

## Done when

`docs/03-solution-design/mvp-local.md` records Flow H, SD-48–SD-51, VAL-18, OD-34, and the TikTok collection unhappy paths. Hand attach stays (SD-35). Remake input stays operator-attached files until Q-27 is answered. Recorded 2027-01-01. `mvp-local.md` still treats Q-26 as open and still records sign-in reuse after a restart (SD-49, FR-65). [`product-definition.md`](../../02-product-definition/product-definition.md) records D-59 as the Q-26 risk answer and D-60 as sign-in only until quit. This story does not close that contradiction. Done stories are unchanged.

## Coding prompt

None.

## Coding plan

No code. The TikTok research-window design is SD-48–SD-51 in `mvp-local.md`. Q-26, the unnamed TikTok account, D-60 versus SD-49, OD-34, and VAL-18 still gate the build.
