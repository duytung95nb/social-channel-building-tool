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
| Depends on | US-12, US-13, US-10, US-49 |
| Blocks | US-41 |
| Gate | — |
| Traces | SD-12, SD-13, SD-19, VAL-11 |

## Story

As an engineer, I want the release build checked for keys, ports, logs, and the preload surface, so R1 does not ship a secret in the renderer or a listener.

## Done when

VAL-11 is rerun on the release candidate and recorded. A review lists every preload operation and matches it to `mvp-local.md` §5, including style-research attach, prompt write, retry, and drop. A log sample from a failed call contains no key and no image or clip bytes. Defects are fixed in the story that owns the control and noted in implementation notes. This story does not add features.

## Coding prompt

None.

## Coding plan

No code. Review the packaged app, write the results in `docs/06-validation/validation-report.md`, and only then patch a confirmed defect under the owning story.
