# US-13 — Store and verify both API keys

| | |
| --- | --- |
| ID | US-13 |
| Order | 15 |
| Status | Ready |
| Blocked by | — |
| Milestone | MS-2 |
| Work | WB-20 |
| Coding | Required |
| Depends on | US-12 |
| Blocks | US-17, US-49, US-60 |
| Gate | — |
| Traces | FR-46, SD-12, SD-26, SD-55, AC-13, NG13, VAL-11 |

## Story

As an operator on a fresh install, I want to enter the studio Anthropic key and the studio OpenAI key once, so **Brief mới** stays unavailable until both are stored encrypted and I never see the full key again.

## Done when

Operators share the studio keys by hand, outside the app (SD-55). The operator types or pastes each key into the first-launch and **Cài đặt** form. That form is the only time the raw key is in the renderer. `setCredential` verifies with a cheap provider read, requires `safeStorage.isEncryptionAvailable()`, writes `credentials.enc` with owner-only permissions, and stores `last4`, fingerprint, `verifiedAt`, and `status` in SQLite. After submit the form is cleared. `credential` returns `configured`, `last4`, `verifiedAt`, and `status` only. `deleteCredential` removes the blob and the metadata. There is no plaintext fallback. Missing either key shows a banner and disables **Brief mới**. Style-research attach can still happen later. After US-58 and US-60, **Nghiên cứu phong cách** can still open TikTok and extract listed posts while keys are missing. A style-research prompt write waits until both keys are present (FR-46). That prompt-write block is US-49. VAL-11's key checks pass on the packaged app: no plaintext key in `studio.sqlite` or `credentials.enc`, bridge returns `last4` only. Tests: encryption unavailable refuses the write; a 401 marks `status = invalid`.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-13).
Read SD-12, SD-26, SD-55, and the credential rows in mvp-local.md §4 and §5.

SD-55 is the key-entry path. Operators share the studio keys by hand, outside the app. Each operator types or pastes both keys into the first-launch and Cài đặt form. That form is the only time the raw key is in the renderer. setCredential carries it once across the preload. After submit the form is cleared. Later credential reads return last4 only. Do not add a key-sync, file-import, or main-process prompt path.

Main process owns setCredential, credential, and deleteCredential. Verify the key with a cheap read, then encrypt with safeStorage into credentials.enc. If encryption is unavailable, refuse and log a sanitized error. Never write the key into SQLite or into a plaintext file. Renderer shows last4 and verification time. Disable Brief mới until both anthropic and openai credentials are configured and valid.

Tests use fake provider responses, including 401. Packaged VAL-11: search the user-data files for the fixture secret and confirm it is absent. Do not log the key in the failure assertion output.
```

## Coding plan

1. Implement SD-55. The renderer form submits the typed or pasted key once through `setCredential`, then clears the field. The storage rules above stay.
2. Migration for `credentials`. Implement the three operations and the banner.
3. Unit-test the unavailable-encryption refusal with a stubbed `safeStorage`.
4. Run the packaged search from VAL-11 on both systems. Record it in the validation report.
