# US-33 — Check for an update and keep the current version on failure

| | |
| --- | --- |
| ID | US-33 |
| Order | 33 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-6 |
| Work | WB-60 |
| Coding | Required |
| Depends on | US-12 |
| Blocks | US-34, US-35, US-36 |
| Gate | — |
| Traces | SD-17, SD-25, SD-27, Flow A |

## Story

As an operator, I want **Cài đặt** to find a newer GitHub Release and guide the unsigned install, so a failed download leaves the app I already have.

## Done when

The app checks GitHub Releases for this repository. Windows downloads and runs the installer. macOS downloads the `.dmg` and shows the replacement and Gatekeeper steps in Vietnamese. Download or OS-block failure leaves the current version running and the user-data folder unchanged. **Cài đặt** shows the error and can retry. No signing and no silent macOS swap.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-33).
Read Flow A update steps, SD-17, SD-25, and SD-27.

Implement an update check against the public GitHub Releases of this public repository. Download without a token. Windows: download and run the exe for that PC's architecture (x64 or ARM64). macOS: download the arm64 dmg and show Vietnamese replacement steps. On failure, keep the running version and do not touch user data. Do not bundle a token. Do not notarize. Checkpoint waiting belongs to US-34; this story may refuse to start a download while a paid step is marked active if that is the smallest safe behavior, and US-34 replaces it with the real wait.
```

## Coding plan

1. Use SD-27. The feed is public. Do not add a signed-in download or a token.
2. Implement check, download, and the two platform paths.
3. Test a failed download against a fake feed and confirm the version is unchanged.
4. Leave migrations and provenance to US-34 and US-35.
