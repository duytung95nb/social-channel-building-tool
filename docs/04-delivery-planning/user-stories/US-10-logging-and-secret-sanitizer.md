# US-10 — Logging and secret sanitizer

| | |
| --- | --- |
| ID | US-10 |
| Order | 10 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-1 |
| Work | WB-13 |
| Coding | Required |
| Depends on | US-08 |
| Blocks | US-12, US-28, US-40 |
| Gate | — |
| Traces | SD-19 |

## Story

As an operator who hits a failure, I want errors recorded without my API key or image bytes, so I can send a log to engineering.

## Done when

Failures append to `errorLogs` and to `logs/studio-YYYY-MM-DD.jsonl` under user data. The sanitizer removes API keys, authorization headers, and image bytes from message and detail. Renderer errors forward into the same log. Tests cover a key-shaped string and a large binary field coming out redacted. Log rotation is by date as in the folder layout.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-10).
Read SD-19, the errorLogs table, and the observability section in mvp-local.md.

In the main process, write errors to errorLogs and to logs/studio-YYYY-MM-DD.jsonl. Fields: timestamp, phase, component, jobId, runId, attempt, provider, errorCode, httpStatus, providerRequestId, message, detail. Sanitize keys, auth headers, and image bytes before either sink. Forward renderer errors over the preload as a dedicated operation, not as a general channel. Unit-test the sanitizer. Do not build the Nhật ký lỗi screen; that is US-28.
```

## Coding plan

1. Add the `errorLogs` migration.
2. Implement the sanitizer as a pure function and test it.
3. Write one logger used by main. Wire renderer forwarding.
4. Confirm a thrown test error does not persist the fixture secret.
