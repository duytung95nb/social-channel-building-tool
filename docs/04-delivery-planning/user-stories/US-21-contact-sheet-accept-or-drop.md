# US-21 — Contact sheet: accept or drop

| | |
| --- | --- |
| ID | US-21 |
| Order | 23 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-3 |
| Work | WB-34 |
| Coding | Required |
| Depends on | US-19 |
| Blocks | US-22, US-24, US-25 |
| Gate | — |
| Traces | FR-06, FR-09, FR-14, FR-17, NG5, D-51, AC-02 |

## Story

As an operator, I want a contact sheet where I can accept the carousel or drop it with a reason, so a person decides and the app never posts to TikTok.

## Done when

Slides are keyboard-selectable, focus is visible, each image's alt text is the slide text, and contrast meets WCAG AA. **Chấp nhận** and **Bỏ** are available in **Needs review**. The contact sheet lets the operator compare slides the story places the featured product and character on with the snapshot pair (D-51, FR-06). A slide whose story beat does not feature them is not required to show them. **Bỏ** requires a reason from `pack`, `face`, `hands`, `story`, `copyright`, `other`. `other` requires a note (**proposal**, same as the design). There is no control that publishes to a social network. Accept starts the file run only if US-22 is present; otherwise the button stays disabled and the story is not done. Drop from any non-terminal state sets **Dropped**.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-21).
Read Flow B contact-sheet actions, FR-09, FR-14, FR-17, and NG5.

Build the contact sheet for a job in Needs review. Keyboard selection, visible focus, alt text from slide text, WCAG AA contrast. Show the snapshot product and character so the operator can check slides the story places them on (D-51). Actions: Chấp nhận and Bỏ. Reason list pack, face, hands, story, copyright, other; other needs a note. dropJob requires a reason and uses the version check from US-18. No share, publish, or TikTok control. Wire Chấp nhận to acceptJob only when US-22's file run exists; until then keep the button disabled. Do not add regenerate in this story.
```

## Coding plan

1. Render slide images through the app protocol.
2. Implement `dropJob` with the reason list and the version predicate.
3. Check keyboard path and contrast on the packaged window.
4. Leave regenerate and script send-back to MS-4. US-19 already waits for default script approval before this contact sheet.
