# US-52 — Record the style-research spike

**Stale (D-45, 2026-12-29):** The US-51 channel-pack spike is stale. Record the D-45 downloaded-post path after that spike is rewritten. See D-45 in [`product-definition.md`](../../02-product-definition/product-definition.md).

| | |
| --- | --- |
| ID | US-52 |
| Order | 8 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-08 |
| Coding | None |
| Depends on | US-51 |
| Blocks | US-48, US-49 |
| Gate | — |
| Traces | VAL-17, D-38, D-41, D-42, D-43, SD-32, SD-33, SD-34, AC-28 |

## Story

As the product owner, I want the MS-0 style-research spike written down, so MS-9 builds channel naming, post attach, and per-post prompt storage against a recorded fixture result.

## Done when

`docs/06-validation/validation-report.md` records the US-51 harness result: the network and request used, the named channels with follower counts, the two approved channels, the kept fixture posts and any shortfall, one `claude-haiku-5-5` prompt write per kept post, and whether each default criterion landed in 200 to 300 words. An approved channel with 3 kept posts records 3 prompt writes. A failed prompt write is a recorded fail, not a silent skip. App VAL-17, including brief selection, stays MS-9 work. The SD-21 app defaults are unchanged by this spike model. OD-30 stays resolved as SD-33.

## Coding prompt

None.

## Coding plan

No code. Write the evidence from the US-51 output. Do not invent scraping, a URL fetch, or a vendor in the write-up. Do not change `config/model-config.v1.json`.
