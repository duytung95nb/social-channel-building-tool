# US-35 — Check release provenance

| | |
| --- | --- |
| ID | US-35 |
| Order | 35 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-6 |
| Work | WB-62 |
| Coding | Required |
| Depends on | US-33 |
| Blocks | VAL-13's trust half |
| Gate | OD-22 |
| Traces | OD-22, SD-25 |

## Story

As an operator installing an unsigned build, I want the app to check that the download is the release we published, so a mismatched file is not installed.

## Done when

The OD-22 SD entry is implemented on macOS and Windows. A mismatch shows a Vietnamese error and does not replace the app. VAL-13's installer-per-system evidence can cite this check.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-35).
Read OD-22.

Stop until OD-22 names the trusted release information and the mismatch behavior. Implement that check inside the US-33 download path on both systems. On mismatch, leave the installed version running. Test with a fixture asset that fails the check. Do not add a private token.
```

## Coding plan

1. Record OD-22 as an SD entry.
2. Implement the check before any installer is launched.
3. Test the mismatch path on the fake feed.
4. Note the result for VAL-13. The full rc.1 → rc.2 run is US-34.
