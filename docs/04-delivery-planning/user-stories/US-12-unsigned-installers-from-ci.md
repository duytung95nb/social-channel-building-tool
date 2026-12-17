# US-12 — Unsigned installers from CI

| | |
| --- | --- |
| ID | US-12 |
| Order | 12 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-1 |
| Work | WB-15 |
| Coding | Required |
| Depends on | US-09, US-10, US-02 |
| Blocks | US-13, US-33, US-36, US-40 |
| Gate | — |
| Traces | SD-17, SD-25, SD-27, DG-9 |

## Story

As an operator, I want CI-built unsigned installers for my Mac and my Windows PC that I can install, pass the unsigned-launch prompts, and read the version and source link in **Cài đặt**, so packaging problems show up on the first build.

## Done when

CI attaches three unsigned installers and the source to a draft GitHub Release of the public repository: a macOS Apple silicon (M1, arm64) `.dmg`, a Windows x64 `.exe`, and a Windows ARM64 `.exe`. Each installer opens on a matching DP-02 test machine. **Cài đặt** shows the version and the source link. A port check shows no listener. The output-folder failure path shows the D-32 message. The installer contains no API key and no access token.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-12).
Read SD-17, SD-25, SD-27, and DP-02 in docs/03-solution-design/mvp-local.md and docs/04-delivery-planning/delivery-plan.md.

OD-28 and DP-02 are already recorded. Stop if the GitHub repository is still private: SD-27 says it is public, and this story must not publish a private release or put a token in the installer. Switch visibility first, then continue.

Add CI that builds three unsigned installers and attaches them plus source to a draft GitHub Release: macOS Apple silicon (M1, arm64) .dmg, Windows x64 .exe, and Windows ARM64 .exe. Exclude spikes/, env files, and lock images. Add Cài đặt with the running version and the source URL for that version. Do not implement the updater (US-33). Do not sign or notarize. Do not build an Intel macOS installer.

Verify on an Apple silicon Mac and on Windows for both x64 and ARM64: install, unsigned-launch prompts, version visible, no TCP listener, output probe failure message. A hand run of the same packager is allowed only to diagnose a CI failure. The story is done when CI produced the three artifacts and attached them to the draft release.
```

## Coding plan

1. Read SD-27 and DP-02. If the GitHub repository is still private, stop and switch it to public before creating a release. Do not add a token.
2. Choose a packager and record it in implementation notes. Feed it the exclude list from US-02. Targets: macOS arm64, Windows x64, Windows ARM64. No Intel macOS build.
3. Add the workflow and the **Cài đặt** version row. CI attaches the three unsigned installers and the source to a draft GitHub Release.
4. Install each artifact on a matching machine. Record the unsigned-launch steps for US-36. Do not mark VAL-11 fully passed; the key half is US-13. A local packager run may diagnose CI, and it does not replace the CI artifacts.
