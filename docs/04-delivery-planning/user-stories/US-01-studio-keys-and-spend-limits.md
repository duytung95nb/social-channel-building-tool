# US-01 — Studio keys and spend limits

| | |
| --- | --- |
| ID | US-01 |
| Order | 1 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-01 |
| Coding | None |
| Depends on | — |
| Blocks | US-04, US-06 |
| Gate | — |
| Traces | FR-46, D-29, SD-26, R2, ED-1 |

## Story

As the studio account owner, I want dedicated Anthropic and OpenAI project keys with spend limits, and written confirmation that one shared key may be used from two computers, so the spike and the later app spend against a known account.

## Done when

Both consoles show the project, the spend limit, and the key's last four characters in the validation notes. The provider confirmation for the shared-key setup is recorded. The raw keys exist only with the account owner and, later, in each operator's `credentials.enc`.

## Coding prompt

None.

## Coding plan

No code. The account owner creates the keys, sets the limits, and confirms the shared-key arrangement with each provider (the account half of OD-15). Hand the keys to engineering as environment variables for US-04. Do not commit them.
