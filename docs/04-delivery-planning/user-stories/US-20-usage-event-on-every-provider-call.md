# US-20 — Usage event on every provider call

| | |
| --- | --- |
| ID | US-20 |
| Order | 20 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-3 |
| Work | WB-33 |
| Coding | Required |
| Depends on | US-08 |
| Blocks | US-19, US-39, US-49 |
| Gate | — |
| Traces | M16, FR-46 |

## Story

As the studio account owner, I want every Anthropic and OpenAI call recorded with the operator and the key fingerprint, so spend on this computer can be tied to a profile without storing prompt text.

## Done when

`usageEvents` has the columns in `mvp-local.md` §4. The writer takes owner id, key fingerprint, step, model, and token or image counts. It stores no prompt and no key. US-19 cannot merge a live call without this writer. US-49 cannot merge a style-research prompt write without this writer (FR-46). A test inserts one script event and one image event and reads them back without a secret column.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-20).
Read the usageEvents table and M16.

Add the usageEvents migration and a main-process writer. Columns as in mvp-local.md. No prompt text, no key, no image bytes. Export the writer for the pipeline. Index (ownerId, at). Test a round trip. Do not call a provider.
```

## Coding plan

1. Migration and writer.
2. Test the round trip and assert the row has no prompt field.
3. Leave call-site wiring to US-19 and US-49, and require it in those stories' done checks.
