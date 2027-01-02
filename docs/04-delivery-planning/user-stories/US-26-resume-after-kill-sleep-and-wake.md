# US-26 — Resume after kill, sleep, and wake

| | |
| --- | --- |
| ID | US-26 |
| Order | 28 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-4 |
| Work | WB-43 |
| Coding | Required |
| Depends on | US-19, US-22 |
| Blocks | US-34 |
| Gate | OD-14 (already required for US-19) and OD-20 for interrupted filing. |
| Traces | SD-11, DG-6, VAL-10, VAL-14 |

## Story

As an operator, I want a killed app, a closed lid, or a wake to continue from the last finished slide, so I do not pay for that slide again.

## Done when

Launch and `powerMonitor` `resume` sweep unfinished generate, render, regenerate, and—per the OD-20 entry—pending or partial filing. `suspend` stops new paid dispatch. `powerSaveBlocker` (`prevent-app-suspension`) is held only while a run is active. Style-research prompt-write resume is US-49. TikTok extraction interrupt and **Tiếp tục tải** are US-60; this story does not restart extraction by itself. The OD-14 rule for a lost response is the one already recorded. VAL-10: kill after the first slide file and its row exist; restart does not request that slide. VAL-14 is observed on both systems when test machines are available. Tests kill the pipeline at each checkpoint against the fake provider.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-26).
Read SD-11, the power paragraphs in mvp-local.md §5 and §7, OD-14, and OD-20.

Implement the launch and resume sweep from the last committed checkpoint. Pause dispatch on suspend. Hold powerSaveBlocker only while a run is active, then release it. Filing recovery must follow the OD-20 SD entry; do not invent a second scan. Fake-provider tests: kill after a committed slide, kill before the row commit (use the OD-14 rule), and an interrupted file step per OD-20. Do not repeat a committed slide's provider call.
```

## Coding plan

1. Confirm OD-20 is an SD entry. OD-14 should already be one from US-06.
2. Add the sweep and the power hooks.
3. Automate the kill points.
4. Record VAL-10 and VAL-14 on the packaged apps when the machines are free. VAL-14 is a manual power observation; do not fake the OS assertion in a unit test and call it VAL-14.
