# US-23 — Optional script approval

| | |
| --- | --- |
| ID | US-23 |
| Order | 23 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-4 |
| Work | WB-40 |
| Coding | Required |
| Depends on | US-19 |
| Blocks | US-31 |
| Gate | — |
| Traces | FR-08, D-08, D-27 |

## Story

As an operator, I want a brief to optionally wait for me to approve the script, so the default path still skips that stop and an opted-in brief does not spend image calls until I say so.

## Done when

The brief stores the opt-in. Script completion with the flag on enters **Awaiting script approval**. **Duyệt** (`approveScript`) moves to **Generating slides** and starts render. **Gửi lại** (`sendBackScript`) requires a reason, writes `regenerationCommands` in the same transition, and starts a `script` run. **Bỏ** still requires a reason. A default brief never shows this stop. Tests cover both flags.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-23).
Read Flow B script-approval steps and approveScript / sendBackScript in mvp-local.md §5.

Add a per-brief script-approval flag, default off. When on, generate stops in Awaiting script approval. Duyệt starts render. Gửi lại requires a reason, inserts regenerationCommands (targetType script, reason, note, product, character, style), and reruns the script step with the note. Use the US-18 version check. Default briefs skip this screen. Tests for both paths with a fake provider.
```

## Coding plan

1. Migration for `regenerationCommands` if no earlier story added it.
2. Branch the generate run on the flag.
3. Test approve and send-back, including the command row.
4. Confirm a flag-off job from US-19 still reaches **Needs review** with no approval screen.
