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
| Gate | DP-02 (target OS and CPU). OD-28 before any release is published: a private repo must not ship an updater token inside the installer. Publishing a draft internal build still needs a visibility decision. |
| Traces | SD-17, SD-25, DG-9 |

## Story

As an operator, I want a CI-built `.dmg` and `.exe` I can install, pass the unsigned-launch prompts, and read the version and source link in **Cài đặt**, so packaging problems show up on the first build.

## Done when

CI on macOS and Windows runners attaches unsigned installers and the source to a draft GitHub Release. Both installers open on the DP-02 test machines. **Cài đặt** shows the version and the source link. A port check shows no listener. The output-folder failure path shows the D-32 message. The installer contains no API key.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-12).
Read SD-17, SD-25, OD-28, and DP-02.

Stop if OD-28 or DP-02 has no SD or decision record. Then add CI that builds an unsigned macOS .dmg and a Windows .exe for the architectures DP-02 names, and attaches them plus source to a draft GitHub Release. Exclude spikes/, env files, and lock images. Add Cài đặt with the running version and the source URL for that version. Do not implement the updater (US-33). Do not sign or notarize.

Verify on both test machines: install, unsigned-launch prompts, version visible, no TCP listener, output probe failure message.
```

## Coding plan

1. Close OD-28 and DP-02 in the design or decision log.
2. Choose a packager and record it in implementation notes. Feed it the exclude list from US-02.
3. Add the workflow and the **Cài đặt** version row.
4. Install both artifacts. Record the unsigned-launch steps for US-36. Do not mark VAL-11 fully passed; the key half is US-13.
