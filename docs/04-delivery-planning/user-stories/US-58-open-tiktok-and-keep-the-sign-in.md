# US-58 — Open TikTok and keep the sign-in

| | |
| --- | --- |
| ID | US-58 |
| Order | 58 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-10 |
| Work | WB-98 |
| Coding | Required |
| Depends on | US-57, US-12, US-11 |
| Blocks | US-59 |
| Gate | VAL-18 recorded as a pass or a recorded path that still allows the window. OD-34 before the sign-in is treated as stored. D-60 versus SD-49: stop until `mvp-local.md` records the current FR-65 lifetime. Do not invent persist-across-restart or clear-on-quit. |
| Traces | FR-64, FR-65, NFR-10, AC-33, AC-34, D-56, D-57, D-58, D-60, SD-48, SD-49, OD-34, NG15 |

## Story

As an operator, I want **Mở TikTok** to open the real TikTok site in a studio window where I can sign in myself, so I can browse posts without installing another program and without giving the studio my TikTok password.

## Done when

**Nghiên cứu phong cách** offers **Mở TikTok**. The research window is a separate studio window: a studio-owned toolbar and the real TikTok site (SD-48). TikTok’s view has no preload bridge and uses `persist:tiktok` (SD-49). No Douyin or RedNote control is offered (D-57). The operator signs in on TikTok’s page, including a captcha or 2FA. The studio never asks for or stores the password. `tiktokSession` returns signed in or not, never a cookie. **Đăng xuất TikTok** closes the window and clears `persist:tiktok`. Logs and `errorLogs` contain no cookie, request header, page body, or signed media address. Camera, microphone, location, and notification requests are denied. The sign-in lifetime follows the FR-65 wording then recorded in `mvp-local.md`. On a computer with only the studio installed, the operator can open TikTok, sign in, search, and open a post (AC-33 window half, NFR-10). Tests: toolbar-only preload, default session unused, sign-out clears the partition, bridge returns no cookie, sanitizer redacts a session-shaped value.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-58).
Read Flow H, SD-48, SD-49, FR-64, FR-65, OD-34, and the TikTok window isolation rules in mvp-local.md.
Stop until US-57 is Done. Stop until mvp-local.md records the current FR-65 sign-in lifetime. Stop until OD-34 is an SD entry before treating the sign-in as stored.

Build openTikTok, tiktokSession, and signOutTikTok. Use a BaseWindow with a studio toolbar view and a sandboxed TikTok view. Only the toolbar has the preload bridge. Use persist:tiktok, never the default session. Do not inject script into TikTok’s page. Do not offer Douyin or RedNote. Do not add posts or extract in this story. Do not log cookies or page bodies. Do not enable a fuse unless the OD-34 SD entry says so.
```

## Coding plan

1. Stop until US-57 is Done and the Gate row is closed in `mvp-local.md`.
2. Add the research window, `persist:tiktok`, and the three session operations.
3. Deny device permissions, cancel page-started downloads, and reject bridge calls that do not come from a studio-owned view.
4. Test isolation, sign-out, and sanitizer redaction. Leave the research list and extraction to US-59 and US-60.
