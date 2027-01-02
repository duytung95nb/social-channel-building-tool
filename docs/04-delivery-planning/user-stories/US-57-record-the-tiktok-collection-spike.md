# US-57 — Record the TikTok collection spike

| | |
| --- | --- |
| ID | US-57 |
| Order | 57 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-10 |
| Work | WB-97 |
| Coding | None |
| Depends on | US-56 |
| Blocks | US-58, US-59, US-60 |
| Gate | VAL-18 recorded. A refused sign-in or extraction is a recorded fail and stops the MS-10 build. |
| Traces | VAL-18, SD-48–SD-51, OD-34, Q-26, AC-33, AC-34 |

## Story

As the product owner, I want the TikTok collection spike written down, so MS-10 builds the research window against a recorded sign-in and extraction result.

## Done when

`docs/06-validation/validation-report.md` records the US-56 VAL-18 result on macOS and Windows: sign-in, including 2FA if used; the sign-in lifetime that was tested; one photo-post extract and one video-post extract; sign-out; post-data location; media hosts; video encodings; still-frame result (SD-51); address forms including short share links; and what TikTok returned when it refused. OD-34 options on an unsigned macOS update are recorded. A refused sign-in or extraction is a recorded fail, not a silent skip. AC-33 and AC-34 still run on the finished app. The 2027-01-01 local Electron check is cited as earlier evidence, not as VAL-18.

## Coding prompt

None.

## Coding plan

No code. Write the evidence from the US-56 output. Do not invent a captcha bypass, a changed browser identity, or a vendor in the write-up. If VAL-18 failed, stop MS-10 and keep hand attach (SD-35).
