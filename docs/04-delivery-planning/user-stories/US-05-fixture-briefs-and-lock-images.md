# US-05 — Fixture briefs and lock images

| | |
| --- | --- |
| ID | US-05 |
| Order | 4 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-05 |
| Coding | Required for fixture text only |
| Depends on | US-02 |
| Blocks | US-04 image batch, US-06 |
| Gate | — |
| Traces | AC-10, VAL-03, VAL-04, NG13, ED-2 |

## Story

As an operator, I want 20 fixture briefs and lock images for 3 products and 3 characters ready for the spike, including one product that is not hair care and one brief that uses the SOP hair-topic wording, so VAL-03 and VAL-04 judge the real studio inputs.

## Done when

Twenty brief files are in the repo with no images and no keys. At least one brief is not hair care, and one uses the SOP hair-topic wording. Lock images sit in the ignored directory from US-02. Each image file's role (pack, label, reference, face, hair, wardrobe, style) is listed in the brief by filename, not by committing the bytes.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-05).

Add 20 fixture briefs under spikes/ms0/fixtures/ as data the harness can read. Include one non-hair-care product and the SOP hair-topic wording. Each brief names topic, product, character, style, and the lock-image filenames the operator will place in the ignored lock directory. Do not commit image bytes or API keys. Do not call a provider.
```

## Coding plan

1. Agree the fixture schema with US-04 before writing all 20: topic, product, character, style, pattern note optional, image filenames.
2. Write the briefs. Mark the non-hair-care brief and the SOP hair brief in the file names so VAL-03 can find them.
3. Give Trân and Trúc the ignored folder path and the six-subject list (3 products, 3 characters). They supply the files. Engineering checks names match the briefs and stops there.
