# US-32 — Carry the pattern note onto the accepted piece

| | |
| --- | --- |
| ID | US-32 |
| Order | 33 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-5 |
| Work | WB-53 |
| Coding | Required |
| Depends on | US-30, US-22 |
| Blocks | US-38 |
| Gate | — |
| Traces | FR-13, NG6, NFR-06, AC-09 |

## Story

As an operator, I want a pattern note and source link on the brief to show up in `meta.json`, so the accepted piece records why that pattern was used and the app never fetches the link.

## Done when

The brief can store a pattern note and a source link. Accept copies them into `meta.json` with the loaded patterns and lessons from US-30 (each with creator, `origin: own`, and lesson `step`). The link is text. No code path performs an HTTP GET of that URL. A test accepts a job and reads the note back from `meta.json`.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-32).
Read FR-13, NG6, and the meta.json paragraph in mvp-local.md.

Add pattern note and source link to the brief, copy them into the snapshot, and write them into meta.json on accept along with the resolved pattern and lesson list. Store the URL as text. Add a test that the filing path does not call the network. Vietnamese labels.
```

## Coding plan

1. Extend the brief form and snapshot.
2. Fill the `meta.json` fields US-22 left empty.
3. Test the copy and the absence of a fetch.
4. This closes the local half of AC-09 together with US-29's lack of a frame upload.
