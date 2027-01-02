# US-23 — Approval mode and automatic mode

| | |
| --- | --- |
| ID | US-23 |
| Order | 25 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-4 |
| Work | WB-40 |
| Coding | Required |
| Depends on | US-19 |
| Blocks | US-31 |
| Gate | — |
| Traces | FR-08, FR-63, D-27, D-49, SD-39, AC-32 |

## Story

As an operator, I want the default run to wait so I can adjust and approve the script, and I want to switch that run to automatic mode when I want it to continue to a contact sheet, so creative judgment stays with me and Accept still requires me.

## Done when

A fresh original brief starts in approval mode. Submitting that completed brief is the brief approval stop (FR-63). Script completion enters **Awaiting script approval**. **Duyệt** (`approveScript`) moves to **Generating slides** and starts render. **Gửi lại** (`sendBackScript`) requires a reason, writes `regenerationCommands` in the same transition, and starts a `script` run. **Bỏ** still requires a reason. The operator can switch that run to automatic mode, which continues from the script to the slides with no approval stop. Neither mode accepts the piece without the operator. Remake topic wait is US-43 and US-44. Style-research criteria and prompt waits are US-49. Tests cover both carousel modes.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-23).
Read Flow B run-mode steps, D-49, SD-39, and approveScript / sendBackScript in mvp-local.md §5.

Default run mode is approval. After the script, generate stops in Awaiting script approval. Duyệt starts render. Gửi lại requires a reason, inserts regenerationCommands (targetType script, reason, note, product, character, style), and reruns the script step with the note. Add a per-run switch to automatic mode, which continues from the script to the slides. Use the US-18 version check. Accept still requires the operator. Tests for both modes with a fake provider.
```

## Coding plan

1. Migration for `regenerationCommands` if no earlier story added it.
2. Branch the generate run on run mode. Default is approval.
3. Test approve, send-back, including the command row, and automatic-mode continuation.
4. Confirm neither mode accepts the piece without the operator.
