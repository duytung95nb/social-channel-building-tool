# US-27 — Eight jobs in flight

| | |
| --- | --- |
| ID | US-27 |
| Order | 29 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-4 |
| Work | WB-44 |
| Coding | Required |
| Depends on | US-25 |
| Blocks | US-38 |
| Gate | OD-17 limits, including the dispatch cap and shared backoff. Starting values from US-06 are not a substitute if they were only a measurement plan. |
| Traces | FR-11, FR-63, NFR-02, D-22, D-49, AC-06, VAL-06, SD-46 |

## Story

As an operator, I want eight carousel jobs generating at the same time, so starting the eighth does not stop the first. In automatic mode all eight reach a contact sheet. In the default approval mode all eight reach script approval. A later style-research run sits outside those eight jobs (SD-46). A later TikTok extraction also sits outside those eight jobs (SD-50).

## Done when

A process-wide dispatcher runs up to eight carousel jobs, applies the per-job render cap and the shared 429 backoff from the OD-17 entry, and is configuration rather than a hard-coded guess. Fake-provider tests run eight carousel jobs. In automatic mode all eight reach a contact sheet. In the default approval mode all eight reach script approval. The eight-job cap counts carousel jobs only. Style-research prompt-write dispatch is US-49 and sits outside that cap (SD-46). TikTok extraction is US-60 and also sits outside that cap (SD-50). VAL-06, with real calls and a run report, is recorded when the account owner confirms the quota (ED-5). AC-06's local half passes on one machine.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-27).
Read the concurrency section in mvp-local.md §7 and OD-17.

Implement one dispatcher in the main process. Cap in-flight carousel jobs at the OD-17 value (the product target is eight). Cap per-job render concurrency at the OD-17 value. Share 429 backoff across jobs. Read the numbers from config recorded with the SD entry. Starting the eighth carousel job must not cancel the first. Do not count a later style-research run against those eight jobs (SD-46). Test with fake providers and scripted 429s. Do not run VAL-06 until ED-5 is confirmed. No latency gate.
```

## Coding plan

1. Turn the OD-17 SD entry into config. If the entry is missing, stop.
2. Dispatcher queue plus shared backoff on top of US-25.
3. Fake eight-job test.
4. Schedule VAL-06 with Trân or Trúc only after the fake test is green. Record durations and retry counts.
