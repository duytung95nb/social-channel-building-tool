# US-25 — Retry failures per component

| | |
| --- | --- |
| ID | US-25 |
| Order | 27 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-4 |
| Work | WB-42 |
| Coding | Required |
| Depends on | US-19, US-21 |
| Blocks | US-27 |
| Gate | OD-19 before coding partial-failure and cancel behavior. |
| Traces | FR-15, SD-20, AC-03, AC-07, VAL-15 |

## Story

As an operator, I want a failed script or slide to retry on its own up to three times and then show **Thử lại**, so a finished slide is never bought again and I can drop or retry the failed part.

## Done when

The SD entry for OD-19 is implemented. Classification: 429, 5xx, and timeout retry with backoff and jitter; 401, 403, and policy refusal do not auto-retry. Cap is 3 per carousel component. The component shows `Thử lại x/3`. Exhaustion or a non-retryable error sets **Failed** and a manual **Thử lại** on that component, plus **Thử lại tất cả mục lỗi**. `retryJob` and `retryOutput` exist. Finished slides stay visible. A filing error uses US-22's **Thử lưu lại** rather than moving the job off **Accepted**. Style-research failed-run retry and drop are US-49 (SD-47). Tests use scripted 429, 5xx, 401, timeout, and a double-click conflict. VAL-15's retry UI and log parts are recorded when this story and US-28 are both done.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-25).
Read the failure table, SD-20, and OD-19 in mvp-local.md.

Stop until OD-19 is an SD entry, including one-of-two slides retried, regeneration entered from Failed, and a drop while other slides are in flight. Implement that entry.

Classify errors. Auto-retry 429, 5xx, and timeout up to 3 per script, rewrite-prompts, each slide, and file, with jittered backoff. Do not auto-retry 401, 403, or policy refusal. Show Thử lại x/3 on the component. Then Failed with a manual retry for that component. Finished slide files are not requested again. Leave style-research failed-run retry and drop to US-49. Tests inject fake 429, 5xx, 401, timeout, and a stale version. Log each failure through US-10.
```

## Coding plan

1. Write the OD-19 SD entry with the product owner or engineering lead. Include the drop-during-render rule.
2. Implement classification and the counter on the job JSON.
3. Fake-provider tests listed above.
4. Manual packaged check of the Vietnamese counter. Full VAL-15 waits for US-28 and US-31.
