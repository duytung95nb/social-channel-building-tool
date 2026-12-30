# Iteration report — US-04 generation time and cost

Status: **Draft** (2026-12-24). This report covers the live VAL-03 and VAL-04 runs of [US-04](../04-delivery-planning/user-stories/US-04-script-and-render-spike.md). It is not a production measurement of the Electron app. Stage 08 exit stays open.

**Wording alignment (2026-12-30):** Language in this note follows the product-definition wording review. Role name **operator** stays.

**Style research (D-45–D-49):** Product definition starts visual-style research from downloaded posts the operator attaches and stores one style prompt per attached post. US-51 now describes the downloaded-post spike. This report has no production measurement of that path. VAL-17 has not run.

**Closed MVP product questions (D-50–D-55, 2026-12-30):** M8 now counts accepted carousels whose filed pair matches the brief and whose slides show that pair wherever the story places them (D-51). M19 counts completed style-research runs that store one prompt per attached post, with each criterion in 200 to 300 words, including runs with more than three posts (D-50, D-55). This report has no production measurement of M8 placement or M19. VAL-16 and VAL-17 have not run.

Sources: [product definition](../02-product-definition/product-definition.md) (desktop MVP) M13, M14, NFR-02, C8, D-22; [next-phase.md](../02-product-definition/next-phase.md) FR-31; [mvp-local.md](../03-solution-design/mvp-local.md) VAL-03, VAL-04, SD-21; [delivery plan](../04-delivery-planning/delivery-plan.md) MS-0; [implementation notes](../05-implementation/implementation-notes.md); harness `spikes/ms0/run.ts`, `spikes/ms0/script.ts`, `spikes/ms0/render.ts`; `config/model-config.v1.json`.

Labels: **Fact** is observed in this repository or in recovered run metadata. **Unknown** is a number the run did not keep. **Derived** is arithmetic on recovered facts.

## 1. Review period and released scope

| | |
| --- | --- |
| Period | 2026-12-23 17:49:54Z to 18:42:41Z (2026-12-24 00:49–01:42 local, UTC+7) |
| Scope | Throwaway harness `spikes/ms0/`. Script model `claude-sonnet-5-5`. Image model `gpt-image-2.6-sunburst`, quality `high`. Request size `1152x2048`, output `1080x1920` JPEG. |
| Host | darwin arm64, this checkout |
| Commands | `npm run spike:script` (VAL-03), then `npm run spike:render` (VAL-04), then a resume of `npm run spike:render` |
| Product release | None. US-04 is Done. US-06 still records operator VAL-04 judgement. |

The live batch wrote 20 VAL-03 scripts and 72 VAL-04 `1080x1920` JPEGs plus 9 contact sheets under gitignored `spikes/ms0/output/`. On 2026-12-24 that output directory, the live-run terminal logs, and gitignored `spikes/ms0/locks/` were absent from this checkout. On 2026-12-29 the same default-model artifacts are present under tracked `spikes/ms0/sample-execution/output/`. VAL-03 `run.json` files keep per-brief `latencyMs`. VAL-04 `metrics.json` files keep `byteSize`. Several reused VAL-04 slides still show `latencyMs` 0, matching the earlier resume. Gitignored `spikes/ms0/output/` remains absent.

## 2. Original hypothesis and target outcomes

MS-0 spends provider money to learn whether the default models hold pack, face, and Vietnamese on-slide text before review UI exists. VAL-04 asks for contact-sheet review **with latency and file size**. The delivery plan does not set a faster latency target (D-22, NFR-02, C8). C8 records SOP image wait of about 5–10 minutes per asset including the fix.

FR-31 (cost per finished piece) is Next. M14 counts image generations per accepted carousel. This document sets no spending cap. The US-04 harness was asked to print latency and byte size per image. It was not asked to record dollars, tokens, or provider usage.

## 3. Metric results versus baseline and target

### 3.1 Command wall clock (Fact)

Recovered from Cursor terminal metadata for the three live commands. `running_for_ms` is process wall clock, including npm startup, lock reads, provider waits, resize, and contact-sheet write. It is not the sum of per-call `latencyMs`.

| Command | Started (UTC) | Wall clock | Result |
| --- | --- | --- | --- |
| `npm run spike:script` | 2026-12-23T17:49:54.690Z | 789,038 ms (13 min 9.0 s) | Exit 0. VAL-03 wrote 20 scripts. |
| `npm run spike:render` | 2026-12-23T18:03:28.711Z | 710,109 ms (11 min 50.1 s) | Exit 1. Two contact sheets finished, then OpenAI safety rejection on `04-hair-shampoo-ha` slide 6. |
| `npm run spike:render` resume | 2026-12-23T18:15:48.335Z | 1,612,978 ms (26 min 53.0 s) | Exit 0. VAL-04 wrote 72 slide JPEGs. |

| Aggregate | Value | Basis |
| --- | --- | --- |
| VAL-03 command | 13 min 9.0 s | Fact |
| VAL-04 commands combined | 2,323,087 ms (38 min 43.1 s) | Derived: 710,109 + 1,612,978 |
| Three paid commands combined | 3,110,125 ms (51 min 50.1 s) | Derived |
| Span from VAL-03 start to VAL-04 resume end | 52 min 46.6 s | Derived, includes two short gaps between commands |
| VAL-03 mean wall clock per brief | 39.5 s | Derived: 789,038 / 20. Sequential briefs. Includes the one repair on `17-hair-heat`. |
| VAL-04 mean wall clock per kept slide | 32.3 s | Derived: 2,323,087 / 72. Includes the failed first batch, reuse of finished JPEGs on resume, and one retry. |

The first live `npm run spike:script` exited 1 with `tool_choice: type "tool" and "any" are not supported for this model.` That failed command’s wall clock was not recovered.

C8’s 5–10 minutes per asset is an SOP operator wait, including the fix. The VAL-04 harness rendered slides sequentially with no operator regen loop. The 32.3 s derived mean is not a C8 comparison.

### 3.2 Per-call latency and JPEG size

The harness writes:

- VAL-03 `run.json` / `summary.json`: `briefId`, `repaired`, `attempts`, `latencyMs`, `slideCount`
- VAL-04 `metrics.json` / `summary.json`: `briefId`, `slide`, `latencyMs`, `byteSize`, `width`, `height`

QE round 3 confirmed those latency and byte fields were present and that every kept slide was `1080x1920`. On 2026-12-24 those numbers were absent with gitignored `spikes/ms0/output/`. On 2026-12-29 they are readable again in tracked `spikes/ms0/sample-execution/output/`. This report does not copy the full per-slide table. US-06 copies the figures into the validation record.

VAL-03 scripts each had 6–9 slides. 72 slides across 9 VAL-04 briefs is an 8-slide mean (Derived). Several reused VAL-04 slides still show `latencyMs` 0.

### 3.3 Generation cost (Unknown)

No billed amount, token count, or image-usage unit was recorded. Provider invoices were not read. This report does not estimate dollars from public list prices.

Call inventory that the surviving notes support:

| Provider | Calls that notes support | What is unknown |
| --- | --- | --- |
| Anthropic `claude-sonnet-5-5` | 1 failed live script request with forced `tool_choice`. Then 20 VAL-03 briefs, of which `17-hair-heat` used one repair: 21 successful script calls. VAL-04 reused VAL-03 `script.json` when present. | Whether the failed `tool_choice` request was billed. Token counts. OD-16’s earlier cheap capability request. |
| OpenAI `gpt-image-2.6-sunburst` | 72 kept JPEGs. First render completed two contact sheets, then a safety rejection on `04-hair-shampoo-ha` slide 6. Resume reused finished JPEGs and retried once. | Exact request count above 72. Whether a safety rejection is billed. Image usage units. |

Lower bound of successful kept image writes: 72. Lower bound of successful script writes: 20. Dollar cost remains Unknown until a provider console or invoice is recorded.

## 4. User behavior and feedback

No operator timed these runs. Trân and Trúc have not yet recorded VAL-04 contact-sheet judgement; that is US-06. No user feedback on wait time or spend was collected.

## 5. Reliability, quality, support, and cost findings

- VAL-03 completed 20 valid scripts. One brief needed the allowed repair.
- VAL-04 needed a resume after one safety rejection. Finished slides were reused, so the resume did not re-request those images.
- Sequential render of 72 kept slides took 38 min 43.1 s of command wall clock across the failed batch and the resume.
- Cost instrumentation is absent. FR-31 and `usageEvents` (US-20) are later work. The throwaway harness never stored usage.
- Gitignored `spikes/ms0/output/` is still absent. Tracked `spikes/ms0/sample-execution/output/` now holds the per-call latency and JPEG size evidence the delivery plan asks MS-0 to record.

## 6. Unexpected outcomes and confounding factors

- The first live script command failed on `tool_choice` and was rerun after the harness stopped sending it.
- One OpenAI safety rejection interrupted VAL-04. Resume wall clock includes reuse of already finished JPEGs, whose recorded `latencyMs` is 0 in the harness.
- Sample size is one sequential run on one Mac, one studio key pair, and the nine VAL-04 briefs. It is not eight concurrent jobs (FR-11, AC-06).
- This checkout on 2026-12-24 no longer had `spikes/ms0/output/` or `spikes/ms0/locks/`. Tracked fixture briefs under `spikes/ms0/fixtures/` were also missing from the working tree and were restored from git before this report was written. On 2026-12-29 the default-model run is present under tracked `spikes/ms0/sample-execution/`.

## 7. Lessons and updated assumptions

- Command wall clock for the US-04 paid batch is recoverable: about 13 minutes for 20 scripts and about 39 minutes for the VAL-04 image commands.
- Per-slide latency and JPEG byte size were later recovered from tracked `spikes/ms0/sample-execution/output/`. Tokens and dollars are still unrecorded. A later spike or the app pipeline still needs usage persisted if cost must survive a clean of gitignored output.
- C8 remains the planning latency range. This run does not replace it.
- Cost per piece remains unmeasured. M14 can count 72 kept VAL-04 slides as a generation volume fact; it cannot yet attach spend.

## 8. Recommended decisions

**Continue** MS-0 into US-06 and US-51, with these conditions. US-51 is now the downloaded-post style-research spike (D-43, D-45, SD-35); it uses fixture attached posts, writes one prompt per attached post, and does not call a network API. US-51 has not run.

1. US-06 operator review uses the tracked `spikes/ms0/sample-execution/output/` contact sheets. Do not rerun the 72-slide `quality: high` batch.
2. Copy per-brief VAL-03 `latencyMs` and per-slide VAL-04 `byteSize` from those sample files into the validation record. Treat reused-slide `latencyMs` 0 as reuse, not as a measured generate time.
3. New MS-0 spike calls, including US-51, use `claude-haiku-5-5`. An image plumbing check, if one is required later, uses `gpt-image-2.6-sunburst` at `quality: low`. Those cheap calls do not replace VAL-04 judgement of the SD-21 defaults.

Do not change model or quality defaults from this report. Operator VAL-04 judgement is still open (DP-03).

## 9. Prioritized experiments or improvements

1. **US-06.** Record VAL-03 and VAL-04 in `validation-report.md` after operator review of `spikes/ms0/sample-execution/output/`. Copy per-brief `latencyMs` and per-slide `byteSize` into that record. Do not rerun the `quality: high` batch.
2. **Provider consoles.** Record billed Anthropic and OpenAI amounts for 2026-12-23/24 against the call inventory above. Owner: account owner. This report does not open those consoles.
3. **US-20 / FR-31.** Persist usage on the app path so cost per piece does not depend on gitignored spike files.
4. **No high-quality rerun.** The sample-execution sheets already hold the default-model contact sheets. A later plumbing check, if required, uses `claude-haiku-5-5` and `quality: low`.

## 10. Owners, timing, and next review

| Item | Owner | When |
| --- | --- | --- |
| Operator VAL-04 review and US-06 write-up | Product owner, Trân and Trúc | US-06, using `spikes/ms0/sample-execution/output/` |
| Billed amounts from provider consoles | Account owner | Before treating MS-0 spend as known |
| Copy latency and JPEG size into validation evidence | Engineering, during US-06 | Same review |
| Next measurement review | Product owner | After US-06 records VAL-03 and VAL-04 |

Stage 08 exit is not met. This draft records one spike run, missing cost data, and the next decision: let US-06 judge the sample-execution contact sheets.
