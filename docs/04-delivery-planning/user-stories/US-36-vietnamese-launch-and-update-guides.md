# US-36 — Vietnamese launch and update guides

| | |
| --- | --- |
| ID | US-36 |
| Order | 34 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-6 |
| Work | WB-63 |
| Coding | Required for in-app help; the release-page copy is documentation |
| Depends on | US-12; update pages depend on US-33 |
| Blocks | R1 communication |
| Gate | — |
| Traces | SD-25, TR-10 |

## Story

As an operator, I want Vietnamese steps for Gatekeeper, the Keychain prompt after an update, and SmartScreen, on the release page and in the app, so an unsigned install is something I can finish without an engineer on the call.

## Done when

The release page and in-app help include the macOS path (drag to `/Applications`, then **Cài đặt hệ thống → Quyền riêng tư & Bảo mật → Vẫn mở**, optional Terminal `xattr` fallback, and the Keychain note — see `docs/07-launch/macos-install-guide.md`; on macOS 15+ Right-click → **Mở** no longer bypasses Gatekeeper) and the Windows SmartScreen path. The strings live in the resource file or the release notes, not only in chat.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-36).
Read Flow A's macOS and Windows launch bullets.

Add in-app help, reached from Cài đặt, with the Vietnamese Gatekeeper, Keychain-after-update, and SmartScreen steps from mvp-local.md Flow A. Add the same steps to the GitHub Release draft body. Do not change the updater behavior.
```

## Coding plan

1. Write the help copy into the string resource.
2. Link it from **Cài đặt**.
3. Put the same steps on the draft release. US-41 promotes them to the `v1.0.0` page.
4. An operator walks the steps on both systems once. Record gaps in the validation report.
