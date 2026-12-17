# Implementation notes

Status: US-02 complete locally (2026-12-17). No application source, Electron shell, or provider client exists. Nothing has been published as a GitHub Release.

## 1. Current implementation status by milestone

| Milestone | Status                                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------------------------- |
| MS-0      | US-02 done. Harness root is `spikes/ms0/` with a README only. US-03 and US-05 are the next MS-0 stories that can start. |
| MS-1–MS-7 | Not started. US-07 may start; it must not import `spikes/ms0/`.                                                         |

## 2. Requirement-to-code and test mapping

| ID            | Evidence                                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WB-02 / US-02 | `origin` is `git@github.com:duytung95nb/social-channel-building-tool.git`. `spikes/ms0/README.md` exists. `packaging/exclude.txt` lists `spikes/` for the US-12 packager. |
| SD-10, SD-17  | No installer. The exclude list is the rule a later package must honor.                                                                                                    |
| ED-3          | Remote URL is set. SD-27 says the repository is public. The GitHub visibility setting has not been switched. CI runners are still open.                                   |

No automated test runs. This story has no application logic to test.

## 3. Significant decisions and rationale

- The product owner named the remote `git@github.com:duytung95nb/social-channel-building-tool.git`. It was already `origin` (fetch and push). No new repository was created and no release was published.
- On 2026-12-17 the product owner resolved OD-28 as SD-27: this repository is public, and the update feed is its public GitHub Release. DP-02 is macOS Apple silicon (M1, arm64), Windows x64, and Windows ARM64. The GitHub visibility setting was not changed in that documentation update. US-12 still publishes the installers.
- `spikes/ms0/` is the harness root from the delivery-plan proposal. The app must not import it. It is discarded after VAL-03 and VAL-04.
- Lock images for US-05 live in `spikes/ms0/locks/`. That directory is gitignored so image bytes are not committed to the public repository (SD-27, WB-05).

## 4. Deviations from the approved design

None. `spikes/ms0/` was already the proposed path in the delivery plan.

## 5. Configuration, environments, and migrations

Ignored: `.env`, `.env.*` (`.env.example` may be committed later), `*.pem`, and `spikes/ms0/locks/`.

No migrations. API keys are not stored in the repository.

## 6. Operational and security considerations

The remote URL contains no secret. Credentials and lock images are ignored. The decision is that the repository is public (SD-27). Its GitHub visibility setting was not changed.

## 7. Known limitations and technical debt

There is no app build, so the exclude list is not yet enforced by a packager. US-12 must read `packaging/exclude.txt`. The work-item definition of done asks for a merge and green CI; this repository has no application CI, and this change is not committed until the owner asks.

## 8. Verification performed

- `git remote -v` shows `origin` fetch and push as `git@github.com:duytung95nb/social-channel-building-tool.git`.
- `spikes/ms0/README.md`, `.gitignore`, and `packaging/exclude.txt` are in the working tree.
- No release was created.

## 9. Remaining work and blockers

US-03, US-05, and US-07 depend only on US-02 and have no open gate. US-04 still waits on US-01, US-03, and US-05. ED-1 and DP-05 are unchanged. OD-28 and DP-02 are recorded and are not implementation yet. US-12 still waits on US-09 and US-10, and it stops if the repository is still private.
