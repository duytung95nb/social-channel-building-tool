# US-11 — Vietnamese strings, slugs, and the app protocol

| | |
| --- | --- |
| ID | US-11 |
| Order | 9 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-1 |
| Work | WB-14 |
| Coding | Required |
| Depends on | US-07 |
| Blocks | US-09, US-14, US-15 |
| Gate | — |
| Traces | NFR-01, mvp-local §5 local API |

## Story

As an operator, I want the interface in Vietnamese and slide images shown from my user-data folder only, so a topic with diacritics survives and the window cannot load an arbitrary file.

## Done when

Renderer copy comes from one UTF-8 resource file. An ASCII slug helper strips diacritics for output paths and keeps the display string unchanged. A custom app protocol serves a file only when its resolved path is inside the user-data directory. A test requests a path outside that directory and gets a refusal.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-11).
Read NFR-01 and the local API intro in mvp-local.md §5.

Add a Vietnamese string resource and use it for any label this shell shows. Add a pure ASCII slug helper for output paths and unit-test Vietnamese input, empty input, and characters that are unsafe in paths. Register an app protocol that serves files only from inside the user-data directory. Reject traversal and paths outside that root. Do not add catalog screens.
```

## Coding plan

1. Add the resource file and a helper the renderer must use for new strings.
2. Test the slug helper.
3. Register the protocol in main. Test an in-root file and a traversal path.
4. Hand the protocol URL shape to US-15 and US-21. The renderer stores that URL, never a raw filesystem path to a key.
