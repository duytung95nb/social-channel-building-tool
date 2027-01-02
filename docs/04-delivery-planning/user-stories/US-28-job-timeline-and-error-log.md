# US-28 — Job timeline and error log

| | |
| --- | --- |
| ID | US-28 |
| Order | 30 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-4 |
| Work | WB-45 |
| Coding | Required |
| Depends on | US-10, US-18 |
| Blocks | VAL-15 log evidence, together with US-25 |
| Gate | — |
| Traces | SD-19 |

## Story

As an operator, I want the job to show its runs and actions beside the matching errors, and a **Nhật ký lỗi** view that can open the logs folder, so I can see why a component failed.

## Done when

The job page lists `runs[]`, `actions[]`, and matching `errorLogs`. **Nhật ký lỗi** filters by `jobId`, phase, and component. `openLogsFolder` opens `<userData>/logs/`. The view shows the sanitized message only. Strings are Vietnamese. Style-research errors use phase `style-research` when US-49 lands. Extraction errors use phase `extract` when US-60 lands. Those rows contain no TikTok session value.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-28).
Read SD-19 and the errorLogs / openLogsFolder operations.

Add the job timeline from runs, actions, and errorLogs. Add Nhật ký lỗi with filters and openLogsFolder. The renderer receives sanitized rows only. No new log fields. Vietnamese labels.
```

## Coding plan

1. Query operations on the preload.
2. Timeline on the job page and the settings view.
3. Test that a sanitized row still has no key after it crosses the bridge.
4. Complete the VAL-15 log clause with US-25.
