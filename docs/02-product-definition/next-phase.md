# Product definition — Next phase

Sources: [`IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md), [`CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md), and the MVP definition in [`product-definition.md`](product-definition.md).

Status: **Defined, not started.** This phase is required before the week-volume target is a commitment. It follows the [desktop MVP](product-definition.md) and the [hosted enhancement](hosted-enhancement.md). Design for this phase is not yet written. The MVP design of record remains [`mvp-local.md`](../03-solution-design/mvp-local.md).

**Phase split (2026-12-30):** Product definition is now one document per phase. [`product-definition.md`](product-definition.md) is the desktop MVP. This document holds Next: video, video remake, automated quality check, and cost visibility. Requirement IDs, metrics, acceptance criteria, and recorded decisions are unchanged.

How to read this document:

- **Fact** — stated in the SOP or recorded as a working-session answer.
- **Assumption** — a planning number or interpretation, marked **(assumption)**. It is not a measured baseline.
- **Proposal** — a target this definition recommends, marked **(proposed)**. It is not an acceptance gate until the evidence named next to it exists.
- **Decision** — a product choice recorded so later stages can follow it. Canonical MVP decisions stay in [`product-definition.md`](product-definition.md).

This document defines observable behavior for the Next phase. It leaves system structure, vendors-as-architecture, and screen layout to solution design.

## 1. Product summary and target users

The studio is still staffed around Trân and Trúc. Both remain generalists **(assumption)**. There is no carousel seat and no video seat (D-20). After the MVP carousel path is real, this phase adds video as short scenes, an automated quality check, and cost visibility so the week-volume target can become a commitment.

The channel owner still feels the result as insufficient posting volume and has no separate role **(assumption)**. Production still ends at the finished-asset folder. Publish stays Later ([`later-phase.md`](later-phase.md)).

MVP behavior that this phase continues to rely on — own queue, brand catalog, carousel generation, remake, style research, approval mode, and studio API keys — is defined in [`product-definition.md`](product-definition.md).

## 2. Problem statement

Discovery problems that this phase traces to:

| ID  | Problem                                                                                        | Evidence                                              |
| --- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| P1  | Research starts over for every piece. A good creative pattern stays trapped in one chat.       | SOP step “Tìm nội dung tham khảo”; discovery §1       |
| P2  | The operator carries context between Claude, ChatGPT, Higgsfield, and CapCut.                  | SOP handoffs; discovery §2                            |
| P3  | Pack, face, anatomy, scene order, and copyright problems are found after generation spend.     | SOP repair rules and the copyright note; discovery §3 |
| P4  | Videos over ~10 seconds break and are repaired by hand in CapCut.                              | SOP video note; discovery §4                          |
| P5  | Brand locks, prompts, and half-finished pieces are split across two accounts and two chat histories. | SOP cost table (per-person plans); discovery §5       |
| P6  | Creative judgment is real and unpublished, so a batch cannot be reviewed inside a short review pass. | Discovery §6. Rejection rate is explicitly deferred.  |

P4 is the video-length failure this phase addresses. P3 and P6 are the quality and review failures the automated check addresses. P1 and P2 remain the MVP problems; this phase does not reopen copy-paste as the default path.

At the planning target, two people have about two minutes of attention per finished piece **(proposed arithmetic; unmeasured)**. Requirements that make that two-minute review pass credible — automated quality check and scene-level video — are this phase. The weekly content slate is Later (D-15).

## 3. Goals, non-goals, and success metrics

### Goals

| ID  | Goal | Priority |
| --- | --- | --- |
| G3  | Raise finished content volume to the planning target: 1,600 carousels and 100 videos a week.                                                                                                                                                     | Outcome, after Next scope. **(proposed)** |
| G5  | Catch a product that does not match its brand lock, a drifted face, broken anatomy, broken scene order, and copyrighted inputs before a person reviews, and before a Higgsfield run that will return nothing. In the SOP the product lock is the pack shot. | Next                                      |
| G7  | Remake a source carousel from another social channel so the finished file carries the brief’s product and character, and the source character and product are gone. Video remake is the same goal on the Next video path.                       | MVP for carousel; Next for video          |

G7’s carousel half is MVP. Video remake is the same goal on this phase’s video path.

Non-goals that still bind this phase, including NG2, NG5, NG8, and NG10, are recorded in [`product-definition.md`](product-definition.md).

### Success metrics

**Outcome metrics (proposed). They are not MVP gates. They become commitments after this phase and Q-01.**

| ID  | Metric                                                         | Baseline (assumption)                                                          | Proposed target                                        | Gate                                    |
| --- | -------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------ | --------------------------------------- |
| M1  | Finished pieces / week                                         | ~100                                                                           | 1,700                                                  | After Next scope and Q-01               |
| M2  | Carousels / week                                               | ~80 (80% mix)                                                                  | 1,600 (20×)                                            | Same                                    |
| M3  | Videos / week                                                  | ~20 (20% mix)                                                                  | 100 (5×)                                               | Same                                    |
| M4  | Operators                                                      | 2                                                                              | 2                                                      | Every release                           |
| M5  | Operator minutes to review one piece the quality check already passed | Unknown. Sketch is ~70 min of hands today. Arithmetic at the target is ~2 min. | ~2 min **(proposed)**                                  | After the quality check exists and Q-01 lands |

Derived daily picture at the proposed week target, on a 5-day week: about 320 carousels and 20 videos a day. This figure is arithmetic from M2 and M3 and adds no separate commitment.

**Watched figures this phase makes visible.**

| ID  | Figure | Planning note |
| --- | --- | --- |
| M12 | Send-back rate on the human review pass | Track. Do not set a goal (NG3).                                                                                                                                                                                                                                  |
| M13 | Higgsfield credits / week               | SOP frames ~1,000 credits as about 5 videos over 10 seconds including repairs. At that framing, ~20 videos/week is on the order of 4,000 credits, and 100 videos/week is on the order of 20,000 **(assumption)**. Visible before video scale (FR-31). Not a cap. |
| M14 | Image generations per accepted carousel | Count them. Carousel volume is the larger generation bill. No budget is set in this document.                                                                                                                                                                    |

## 4. User journeys and jobs to be done

Jobs that stay with the operators remain: choose the theme, approve or reject a creative pattern, approve brand-lock changes, accept / regenerate / drop a finished piece, and escalate a failure the quality check has not seen.

### JTBD-4. Produce a video as short scenes

Priority: **Next**. Traces to P3, P4, direction D.

The operator writes the beat list they already write today, picks one product and one character, and marks each beat as original action or as a swap onto an existing clip (FR-20, FR-24). The product, character, visual style, creative patterns, and lessons on that brief follow the same default-own, select-the-other rule as a carousel (D-16). The workflow generates shots of at most 10 seconds, applies the two-strike repair to the broken shot, and assembles the good shots in beat order (FR-21, FR-22, FR-23). The operator can pull the job out and finish it in CapCut (FR-23, NG8).

### JTBD-5. Review only what needs creative judgment

Priority: **Next**. Traces to P3, P6, G5.

Before a piece reaches the queue for creative review, checks cover the featured product against its brand lock, the character’s face and hair, hands and limbs and text, scene order, and copyrighted inputs (FR-26, FR-27). The character’s hair is appearance, including when the featured product is not hair-care. The human queue contains creative calls and checks the system is unsure about (FR-28).

### JTBD-8. Remake a video from another social channel

Priority: **Next**. Carousel remake is MVP and is defined in [`product-definition.md`](product-definition.md). Traces to P1, P2, SOP research and Genjutsu replacement, D-35.

The operator finds a video on another social channel the way they do today, saves the media themselves, and starts a remake on their own queue. The remake brief names the source media, an optional source link, a topic, one product, one character, one visual style, and format video (FR-48, FR-50). The workflow keeps the source’s shot order, replaces the source character and product with the brief’s snapshot, and produces a new video. Source media stays a job input. It is not a catalog, pattern, or lesson asset, and the accepted file does not keep the source frames (FR-51, NG6). The operator accepts, regenerates, or drops the remake on the same review path as an original piece (NG5). A remake does not search or download from Douyin, TikTok, or RedNote (NG7).

## 5. Functional requirements

Priority: **Next** — required before G3 is a credible commitment. Video, video remake, automated quality check, cost visibility.

| ID    | Requirement | Trace | Test |
| ----- | --- | --- | --- |
| FR-20 | A video brief requires a topic, one product, one character, format video, and an ordered beat list. Each beat states the action. Which product, character, and visual style are applied, and which creative patterns and lessons load, follow D-16. Lesson context for the video prompt step and the video output step follows D-37. Setting and camera references may be attached to the job; they are job inputs, not catalog types **(assumption, until evidence says setting is a catalog)**.                                                                           | Direction B, SOP video steps 1–2, D-16           | A video brief missing the beat list does not generate. A complete brief does. A default video brief does not apply the other operator’s product.                                                                                                                    |
| FR-21 | A video that would have been one clip over 10 seconds is produced as ordered shots of at most 10 seconds each, generated from the beat list.                                                                                                                                                                                                                            | P4, direction D                                  | A three-beat brief yields three shots, each ≤10 seconds, in beat order.                                                                                                                          |
| FR-22 | When a shot fails a check, the workflow runs that shot once more with the same prompt and inputs. When the second result fails, the workflow rewrites that shot’s prompt and regenerates that shot. Other shots in the piece stay as they are.                                                                                                                          | SOP lần 1 and lần 2, scoped to the scene         | A failing shot is regenerated twice at most before it is surfaced for a person, and a passing sibling shot is not regenerated.                                                                   |
| FR-23 | The workflow assembles passing shots into one video in beat order. An operator can pull the job out and take the shots to CapCut.                                                                                                                                                                                                                                       | P4, NG8                                          | A three-shot pass produces one assembled file in beat order. Pull-out leaves the shots available for manual cutting.                                                                             |
| FR-24 | Each beat records its path. Original action uses the SOP’s Seedance 2.5 path. A swap of character or product onto an existing clip uses the SOP’s Genjutsu path. The existing clip may be a studio clip or operator-supplied source media from a remake (FR-50, D-35). The operator marks the path on the beat **(assumption: the operator marks it; automatic “cheaper path” detection is not specified)**. | Direction D, SOP step 4, D-35                    | A mixed brief sends each beat down the path marked on it. A remake beat uses the Genjutsu path and the attached source clip.                                                                      |
| FR-25 | The video prompt follows the 14-layer structure in the SOP’s prompt file, filled from the beat list and the brand locks. When the workflow adds a detail that was not in the operator’s beat list, it reports that detail on the job before generation.                                                                                                                       | NG10, SOP step 3                                 | A generated prompt is checkable against the 14-layer file (dependency DEP-02). An added detail appears on the job for the operator to see.                                                       |
| FR-26 | Before a piece is offered for creative review, checks cover: the featured product against its snapshot, face and hair against the character snapshot, broken hands or limbs or text, and scene order against the beat list. Catalog products are packaged goods, so the product check is the pack shot (D-52). A failed check retries within the repair rule or holds the piece with the failed check named. | P3, P6, G5, D-13, D-52                                 | A fixture slide with the wrong pack, and a fixture shot with a broken hand, do not arrive as clean passes. The product check uses that product’s own snapshot when the product is not hair-care. |
| FR-27 | When a video prompt or its references contain a logo or a copyrighted image, the job fails that check in seconds and does not start the Higgsfield run. Operator-supplied remake source media is a remake input (FR-51). The check still fails a remake whose prompt or non-source references carry a third-party logo, and it fails an accepted remake that still shows the source brand’s logo, pack, or face (FR-52). Whether a provider will accept the source media itself is R9. | SOP copyright note (5–10 minutes then a refusal), D-35 | A fixture prompt with a third-party logo never starts video generation. A remake fixture whose output still shows the source pack does not arrive as a clean pass.                                 |
| FR-28 | The creative-review queue contains pieces that need a creative call and pieces the quality check marks unsure. A clean pass is presented for a short accept, regenerate, or drop.                                                                                                                                                                                                      | P6, M5                                           | A clean fixture and an unsure fixture are distinguishable on the queue.                                                                                                                          |
| FR-31 | Each finished piece shows the generation cost attached to it: image generations, language-model script and prompt steps, and Higgsfield credits when a video was generated. For Anthropic and OpenAI, the figure attributes spend to the submitting operator under the configured studio API keys (D-29). CapCut time stays manual until an operator logs it.                                                                                                                                         | Direction F, M13, M14, D-29                      | An accepted carousel and an accepted video each show a cost figure broken down by those inputs, with the submitting operator and key fingerprint recorded.                                                                                                  |
| FR-32 | Send-back rate is visible over a week, with reasons from FR-14. The product sets no target rate.                                                                                                                                                                                                                                                                        | NG3, review bounce-back risk                     | A week view shows counts by reason and does not show a pass/fail quota.                                                                                                                          |
| FR-50 | From a video remake brief, the workflow produces a new video whose shots follow the source order. Character or product replacement onto the source clip uses the Genjutsu path in FR-24. The operator can provide that source clip from another social channel (D-54). The remake brief records no rights confirmation (D-53). Shots stay at most 10 seconds, with the FR-22 repair rule and FR-23 assembly or CapCut pull-out. The accepted file records the brief’s product and character. | D-35, D-53, D-54, FR-21–FR-24, C6, G7                        | A two-shot source remake yields two replacement shots in source order, assembled or available for CapCut. The filed piece records the brief’s pair.                                                 |

Carousel remake requirements FR-48, FR-49, FR-51, FR-52, and FR-53 stay in the MVP document. FR-48 still requires a format that matches the source; this phase accepts video source.

## 6. Non-functional requirements

| ID     | Requirement | Trace | Test |
| ------ | --- | --- | --- |
| NFR-04 | Carousel script and prompt behavior follows the SOP carousel template. Video prompt behavior follows the 14-layer file. A change to those instructions is a product change, recorded here, before it ships. | NG10                   | A spot check of prompts against the SOP template (carousel) or DEP-02 (video) shows the same duties: story, per-slide or per-scene detail, brand locks held, extra video detail reported. |
| NFR-07 | Once FR-26 and FR-28 exist, a creative review of a clean pass is on the order of 2 minutes of operator time **(proposed, pending Q-01)**. The initial release does not claim this number. Its claim is M7.        | M5                     | Timed review of clean fixtures after the quality check ships. Not an initial-release test.                                                                                             |
| NFR-08 | The week targets in M1–M3 stay planning targets until Q-01 is recorded and the Next requirements they depend on are in place.                                                                               | Evidence gap           | This document’s acceptance section for G3 stays inactive until that note is updated.                                                                                                |

NFR-01, NFR-03, and NFR-06 continue to apply. Their canonical MVP text is in [`product-definition.md`](product-definition.md). NFR-04’s video half is accepted in this phase against DEP-02.

## 7. Scope

### Next

In the discovery build order, after the carousel path is real:

1. Video as shots of ≤10 seconds, two-strike repair per shot, assembly, CapCut pull-out, 14-layer prompt (FR-20–FR-25).
2. Vision checks and the copyright pre-check (FR-26, FR-27, FR-28).
3. Cost per finished piece, shipping with video (FR-31), and send-back counts, shipping with review (FR-32). Both are in place before video volume is scaled.
4. Video remake of a piece from another social channel (FR-50, AC-26). Carousel remake is in the desktop MVP (D-36). Visual-style research from downloaded posts the operator attaches is in the desktop MVP (D-43, D-45, Q-21).

Both operators run carousel and video. The first phase builds carousel only (D-20). Quality-check accuracy decides whether M5 is reachable. Shipping the quality check before one carousel can be briefed, generated, and filed would automate review of a path that still depends on copy-paste, so the carousel path stays first. The weekly content slate is Later (D-15). Viewing and selecting the other operator’s records ships with the [hosted enhancement](hosted-enhancement.md) (D-28), before video.

### Excluded from this phase

The MVP exclusions in [`product-definition.md`](product-definition.md) still apply. Also out of this phase: the weekly content slate, publish, the shared queue, and optional server-managed key provisioning ([`later-phase.md`](later-phase.md)).

## 8. Constraints, dependencies, and risks

### Constraints

| ID  | Constraint | Source |
| --- | --- | --- |
| C2  | A finished production piece is one carousel or one video.                                                                                                                                                                                                                                                                                                  | Answer 1                    |
| C3  | Mix used for planning is 80% carousel and 20% video **(assumption)**.                                                                                                                                                                                                                                                                                      | Answer 2                    |
| C6  | The video production path carries the SOP’s tools and rules: 14-layer prompt, Seedance 2.5 for original action, Genjutsu for replacement into an existing clip, two-strike repair, CapCut when a person pulls a piece out.                                                                                                                                 | SOP video, C5’s same rule   |
| C8  | Image wait in the SOP is about 5–10 minutes per asset including the fix. Video wait is about 3–5 minutes for a first-pass clip ≤10 seconds, longer on a regen, and about 10–20 minutes for a clip ≥15 seconds or with many inputs. These ranges are the generation latency the product expects. They are measured after release. The product does not set a faster target (D-22).                                                                                                                         | SOP timing notes, D-22      |

C1, C5, C9, C11, C12, C14, and C17 continue to apply from the MVP definition.

### Dependencies

| ID     | Dependency | Blocks |
| ------ | --- | --- |
| DEP-01 | The time log in Q-01: on the next 5 carousels and 5 videos, minutes for search, brief, Claude, paste and generate, regen, and CapCut, plus regen reason, product, and character.                              | Turning M1–M3 and M5 into commitments. Does not block designing the initial release. |
| DEP-02 | The 14-layer prompt file linked from the SOP (`https://drive.google.com/file/d/1aRYZU4-2nQiUeYhSZze3dxhz3Yw65__Z/view`). It is not in this repository. Its contents have not been reviewed for this document. | FR-25 acceptance. Does not block the carousel release.                               |

### Risks

| ID  | Risk | What this definition does about it |
| --- | --- | --- |
| R1  | Review bounce-back. If many pieces need a prompt conversation, attention returns toward a long review and G3 is gone.                                  | FR-14 and FR-32 track reasons and the weekly rate. NG3 forbids inventing a quota. No rejection-rate mitigation is pretended.                                                    |
| R2  | Credits and image volume. Labor stays at two people while generation spend grows with volume.                                                          | FR-31 makes cost per piece visible before video scale. M13 and M14 are watched. This document sets no spending cap. Under D-29, both operators share one Anthropic API key and one OpenAI API key entered manually at setup; `usageEvents` attributes spend by submitting operator (`ownerId`) and provider-console spend limits plus rate-limit backoff manage shared usage (FR-46, M16). |
| R6  | Prompt simplification sends operators back to side chats.                                                                                              | NG10, NFR-04, DEP-02.                                                                                                                                                      |
| R8  | The initial release is used as if it were the 1,700-piece system. It has no quality check and no scene factory, so review time will stay too long for G3. | G3 and NFR-07 are explicitly inactive for the initial release.                                                                                                             |
| R9  | A generation provider may refuse remake source media as a copyrighted input, the same failure the SOP records for Higgsfield.                          | FR-27, FR-51, C14, D-54. The operator can provide source media from another channel. This definition does not claim that every provider will accept it. VAL-16 records provider acceptance for carousel remake. |

## 9. Acceptance criteria

### Week-target outcome

Inactive until Q-01 is filled in and FR-20 through FR-28, FR-31, and FR-32 are accepted. The weekly content slate is not part of this gate (D-15).

| ID    | Criterion                                                                                                                                                           | Covers        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| AC-20 | A video brief with three beats produces shots of ≤10 seconds, repairs a failed shot under FR-22, and assembles a file in beat order, or supports a CapCut pull-out. | FR-20–FR-23   |
| AC-21 | A logo fixture fails before video generation starts. A wrong-pack fixture and a broken-hand fixture do not show up as clean passes.                                 | FR-26, FR-27  |
| AC-23 | Sampled clean passes clear in about 2 minutes, and cost is visible per piece.                                                                                       | NFR-07, FR-31 |
| AC-24 | A counted week reaches the targets then written into M1–M3, with two operators.                                                                                     | G3, G1        |

AC-24 uses “the targets then written” because today’s 1,600 / 100 figures stay proposed until the time log confirms the baseline they multiply.

### Video remake

Inactive until the video path exists. AC-25 is an MVP gate and is listed in [`product-definition.md`](product-definition.md).

| ID    | Criterion | Covers |
| ----- | --- | --- |
| AC-26 | An operator attaches a source video, picks one product and one character, and receives replacement shots in source order, assembled or ready for CapCut. The filed piece records the brief’s pair. | FR-48, FR-50, FR-24, FR-52, FR-53 |

## 10. Open questions and decisions

### Decisions

| ID   | Decision | Consequence |
| ---- | --- | --- |
| D-11 | The operator marks each video beat as original action or as a swap onto an existing clip. **(assumption)**                                                                                                                                                 | FR-24.                                                                                                                                                                        |
| D-20 | Both operators run carousel and video. The first phase builds carousel only. There is no carousel seat and no video seat. When the shared studio arrives, it is one pool, not two format seats. | User answer to Q-06, 2026-12-14. Confirms the generalist assumption and the Now/Next split. NG1, FR-42. Video stays Next. |

D-10, D-35, D-36, D-52, D-53, and D-54 continue to bind this phase. Their canonical text is in [`product-definition.md`](product-definition.md). D-34 keeps the automated visual checker out of the MVP; FR-26–FR-28 remain this phase. Catalog products remain packaged goods (D-52). A remake still starts from operator-supplied source media, including media from another channel (D-54), with no rights-confirmation step (D-53).

### Open questions

| ID   | Question | Why it matters | Owner and next action | Blocks |
| ---- | --- | --- | --- | --- |
| Q-01 | On the next 5 carousels and 5 videos, how many minutes go to search, brief, Claude, paste and generate, regen, and CapCut, and why was each regen done? Which product and character were used? | Confirms or replaces the 100-piece baseline and shows whether ~2 minutes is the right review budget. Can change G3’s number. Does not change the need to remove copy-paste if the SOP handoffs are real. | Trân and Trúc, one week, no new tooling, as discovery’s next step. | AC-20–AC-24, committing M1–M3 and M5                                                                               |
| Q-02 | Which of the ~30×30 pairs are actually used?                                                                                                                                                   | A sparse matrix may want a shorter picker. D-06 keeps the workflow unblocked.                                                                                                                               | Operators, before an allow-list is built.                          | Allow-list only                                                                                                    |
| Q-05 | What is in the 14-layer prompt file, in a copy the repository can review?                                                                                                                      | FR-25 cannot be accepted from a link that this document has not read.                                                                                                                                       | Whoever holds the Drive file, before video build.                  | FR-25, video acceptance                                                                                            |
| Q-10 | What video resolution should a job default to (the SOP lists 480p, 720p, and 1080p)?                                                                                                           | Higher resolution is described as more real, and it affects credits. No default is chosen here.                                                                                                             | Operators, before video build.                                     | The video brief’s default resolution. FR-21 stays “shots of at most 10 seconds.”                                   |

Q-20 is answered as a product input rule in the MVP definition (D-54): the operator can provide source media from another channel. Provider acceptance of that media remains R9 and VAL-16.

### Stage exit

**Stage 02 exit is not claimed for the Next phase.** This document records the already approved Next requirements. It does not start design or delivery. Q-01, Q-05, and Q-10 still block committing M1–M3 and accepting the video path.

Next: solution design for this phase, after the MVP and the hosted enhancement sequence in D-28. Until then, Phase 1 delivery follows [`mvp-local.md`](../03-solution-design/mvp-local.md).
