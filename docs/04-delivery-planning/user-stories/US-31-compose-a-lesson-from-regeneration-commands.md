# US-31 — Compose a lesson from regeneration commands

| | |
| --- | --- |
| ID | US-31 |
| Order | 34 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-5 |
| Work | WB-52 |
| Coding | Required |
| Depends on | US-29, US-23, US-24 |
| Blocks | US-38 |
| Gate | — |
| Traces | FR-43, SD-18, SD-31, D-37, VAL-15 compose part |

## Story

As an operator, I want to filter past regeneration commands and save a lesson only after I confirm, so a send-back never becomes a lesson by itself.

## Done when

`regenerationCommands` can filter by reason, product, character, style, and uncomposed. **Soạn bài học** from **Thư viện → Bài học** and from the contact sheet pre-fills a draft from the selected commands, including step `prompt` for a script command and step `output` for a slide command. **Lưu bài học** writes the lesson only after confirmation and stores `sourceCommandIds` and `step`. Cancelling the draft writes nothing. Tests: no row appears before confirmation. VAL-15's compose clause is recorded.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-31).
Read Flow D and the regenerationCommands operation.

List and filter regenerationCommands. Soạn bài học pre-fills note, reason, and step from the selection: script commands pre-fill `prompt`, slide commands pre-fill `output`. Lưu bài học is a separate confirm and is the only insert into lessons. Link sourceCommandIds. Cancelling leaves the lessons table unchanged. Do not fetch external content. Test the cancel path and one confirmed save.
```

## Coding plan

1. Filter UI in the library and an entry on the contact sheet.
2. Draft state stays in the renderer until confirm.
3. Tests for cancel and save.
4. Record the VAL-15 compose result in the validation report.
