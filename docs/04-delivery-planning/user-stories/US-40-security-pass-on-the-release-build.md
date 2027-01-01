# US-40 — Security pass on the release build

| | |
| --- | --- |
| ID | US-40 |
| Order | 41 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-7 |
| Work | WB-72 |
| Coding | None unless the pass finds a defect |
| Depends on | US-12, US-13, US-10, US-49, US-60 |
| Blocks | US-41 |
| Gate | If `mvp-local.md` drops SD-48–SD-50 after Q-26 is answered no, US-60 is not required. Until that drop is recorded, US-60 stays a dependency. |
| Traces | SD-12, SD-13, SD-19, SD-48, SD-49, VAL-11, NFR-10 |

## Story

As an engineer, I want the release build checked for keys, ports, logs, and the preload surface, so R1 does not ship a secret in the renderer or a listener.

## Done when

VAL-11 is rerun on the release candidate and recorded. A review lists every preload operation and matches it to `mvp-local.md` §5, including style-research attach, prompt write, retry, and drop. If the TikTok route is in the build, the review also covers `openTikTok`, `tiktokSession`, `signOutTikTok`, the research-list operations, and extraction, and confirms TikTok’s view has no preload bridge. A log sample from a failed call contains no key and no image or clip bytes. A TikTok sample contains no cookie, request header, page body, or signed media address. Defects are fixed in the story that owns the control and noted in implementation notes. This story does not add features.

## Coding prompt

None.

## Coding plan

No code. Review the packaged app, write the results in `docs/06-validation/validation-report.md`, and only then patch a confirmed defect under the owning story.
