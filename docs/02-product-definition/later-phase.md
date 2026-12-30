# Product definition — Later phase

Sources: [`IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md), [`CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md), and the MVP definition in [`product-definition.md`](product-definition.md).

Status: **Defined, not started.** This phase starts after each operator’s finished-asset folder is a reliable source of finished pieces. It follows the [desktop MVP](product-definition.md), the [hosted enhancement](hosted-enhancement.md), and the [Next phase](next-phase.md). Design for this phase is not yet written.

**Phase split (2026-12-30):** Product definition is now one document per phase. [`product-definition.md`](product-definition.md) is the desktop MVP. This document holds Later: the weekly content slate, publish to TikTok, the shared studio queue, and optional server-managed key provisioning. Requirement IDs, metrics, acceptance criteria, and recorded decisions are unchanged.

How to read this document:

- **Fact** — stated in the SOP or recorded as a working-session answer.
- **Assumption** — a planning number or interpretation, marked **(assumption)**.
- **Proposal** — a target this definition recommends, marked **(proposed)**.
- **Decision** — a product choice recorded so later stages can follow it. Canonical MVP decisions stay in [`product-definition.md`](product-definition.md).

This document defines observable behavior for the Later phase. It leaves system structure, vendors-as-architecture, and screen layout to solution design.

## 1. Product summary and target users

The studio is still staffed around Trân and Trúc (G1). After finished assets are reliable, each operator can approve a week’s content slate from that folder, post an accepted piece to TikTok, and, in the shared studio, finish the other operator’s job. Optional server-managed key provisioning can later remove manual key entry.

Until this phase, posting stays a manual act outside the studio (NG4, D-02). Production’s definition of done remains the file in the creating operator’s finished-asset group.

MVP behavior this phase continues to rely on is defined in [`product-definition.md`](product-definition.md). Cross-operator viewing and selection ship with the [hosted enhancement](hosted-enhancement.md), earlier than this Later scope.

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

P1 is the research and slate problem the weekly content slate addresses. P5 is the split-account problem FR-47 may later ease. The shared queue in discovery direction F returns here as FR-42; it is not the MVP rule (D-14).

## 3. Goals, non-goals, and success metrics

### Goals

| ID  | Goal | Priority |
| --- | --- | --- |
| G6  | Vary creative pattern, product, and character on purpose across the week’s content slate.                                                                                                                                                        | Later                                     |

G1 and G4 continue to apply. Non-goals NG3, NG4, NG5, and NG7 still bind this phase; their canonical text is in [`product-definition.md`](product-definition.md). NG4 ends when FR-40 is in use, and only for TikTok (D-19).

### Success metrics

| ID  | Metric | Baseline (assumption) | Proposed target | Gate |
| --- | --- | --- | --- | --- |
| M6  | Content-slate time                                             | Unknown                                                                        | ~60 min / week per operator **(proposed planning picture)** | Later, when JTBD-6 exists               |

M1–M3 remain the week-volume outcome and are recorded with the [Next phase](next-phase.md). M5’s attention budget is redrawn when FR-40 is in use (FR-41).

## 4. User journeys and jobs to be done

### JTBD-6. Approve a week’s content slate from the finished-asset folder

Priority: **Later**. Traces to P1, G6, D-15.

A few times a week each operator approves their own batch of briefs: topic, creative pattern, product, character, format (FR-29, FR-30). The workflow then produces that operator’s content slate. Each brief still applies and loads the submitting operator’s own products, characters, visual style, creative patterns, and lessons unless that brief selects the other operator’s (D-16). Per-piece reference hunting stays out (NG7).

### JTBD-7. Publish from the finished-asset folder

Priority: **Later**. Traces to working-session answer 5.

Until FR-40, the same two people post manually to TikTok. No other network is in scope for now (D-19). The production queue’s definition of done is the file in that operator’s group in the finished-asset folder (D-02, D-18).

## 5. Functional requirements

Priority: **Later** — after the finished-asset folder is a reliable source of finished pieces. Weekly content slate, publish, shared studio, and optional server-managed key provisioning (FR-47).

| ID    | Requirement                                                                                                                                                                                               | Trace                        | Test                                                                                                 |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| FR-29 | An accepted piece stores creative pattern (hook, story shape, visual style, product moment), product, character, and format before a content slate can be approved from the folder. Source is stored as a link. Frames from the source are not stored. | P1, direction A, D-15 | A slate picker can list that operator’s prior pieces by pattern, product, and character. |
| FR-30 | Each operator can approve their own batch of briefs in one sitting: for each brief, topic, creative pattern, product, character, and format. That batch is the content slate the workflow produces on that operator’s queue. Product, character, visual style, pattern, and lesson context for each brief follow D-16 and D-37 (FR-19, FR-44, FR-45). | Direction A, G6, D-15, D-16 | Approving three briefs in one sitting enqueues three jobs on that operator’s queue with those pairs and that operator’s default patterns and lessons, plus any other-operator record the brief selected. The other operator’s queue is unchanged. |
| FR-40 | An operator can post an accepted piece from their finished-asset group to TikTok. No other network is in scope (D-19).                                                                                            | Answer 5, D-19 | A piece accepted under FR-12 can be posted by its creator to TikTok, and the job records that it went to TikTok. The release offers no other network. |
| FR-41 | When FR-40 is in use, the attention budget in M5 is redrawn to include the publish step, and the redraw is written back into this document before publish is treated as part of the two-minute review pass. | Discovery target-day note    | M5’s note names the publish minutes. Publish is not silently folded into the old 2-minute figure.    |
| FR-42 | Either operator can open the other’s queue and accepted pieces, and can review, regenerate, retry, accept, or drop the other’s job. Either operator can edit a product, character, style, pattern, or lesson the other created. Viewing those records and selecting them onto one’s own brief is already in the initial release (D-16) and is not this requirement. This is the shared studio from discovery direction F and answer 6. Token accounts stay on FR-46 (D-29) until FR-47. | Direction F, answer 6, D-14, D-16, D-29 | Trúc completes a job Trân briefed. Trúc can save a change to a product Trân created, and both see that change. |
| FR-47 | *(Partially superseded by D-29.)* The studio already uses one single Anthropic API key and one single OpenAI API key from the initial release, entered manually by each operator during setup (D-29). A later hosted phase may optionally move key provisioning to server-managed storage so operators do not paste API keys manually during setup. Higgsfield and CapCut are outside this requirement. | D-29 (supersedes D-17, D-24), NG13 | Until server-managed provisioning is adopted, each operator manually enters the studio API keys during setup (FR-46). After server-managed provisioning is enabled in the hosted studio, new operators can run jobs without pasting API keys manually. |

## 6. Non-functional requirements

NFR-01, NFR-03, and NFR-06 continue to apply from the MVP definition. When FR-40 is in use, FR-41 redraws M5. NFR-05 Google sign-in belongs to the [hosted enhancement](hosted-enhancement.md), earlier than this phase.

## 7. Scope

### Later

The weekly content slate, once each operator’s finished assets are a reliable source of finished pieces (JTBD-6, FR-29, FR-30). Post from the operator’s finished assets to TikTok only (FR-40, D-19), then redraw the attention budget (FR-41). The shared queue and job handoff from discovery direction F, including edits to a record the other operator created (FR-42). Viewing and selecting the other operator’s products, characters, visual styles, creative patterns, and lessons is the centralized-learning enhancement (D-16, D-28), earlier than this Later scope. Because D-29 already adopts one shared Anthropic API key and one shared OpenAI API key entered manually by each operator during setup, FR-47 is narrowed to optional server-managed key provisioning in a later hosted phase.

### Excluded from this phase

The MVP exclusions in [`product-definition.md`](product-definition.md) still apply, including no network other than TikTok (D-19) and no separate product for the channel owner.

## 8. Constraints, dependencies, and risks

### Constraints

| ID  | Constraint | Source |
| --- | --- | --- |
| C10 | The publish destination is TikTok only for now (D-19). Posting is manual until FR-40.                                                                                                                                                                                                                                                  | Answer 5, D-19              |

C1 and C9 continue to apply from the MVP definition.

### Dependencies

| ID     | Dependency | Blocks |
| ------ | --- | --- |
| DEP-05 | Networks besides TikTok. Resolved by D-19: TikTok only for now.                                                                                                                                                                         | None. FR-40 posts to TikTok.                                                                               |

### Risks

| ID  | Risk | What this definition does about it |
| --- | --- | --- |
| R4  | Same-looking channel. Consistent pack and face can still mean one repeated story.                                                                      | G6 and FR-30, both Later, are where each operator’s content slate varies pattern, product, and character. Until then the initial release can store a pattern note (FR-13), an approved creative pattern (FR-18), and a lesson (FR-43). Default generation uses the submitting operator’s own records (D-16), so one operator’s product, pattern, or lesson does not enter the other’s finished assets unless a brief selects it. |

## 9. Acceptance criteria

### Later

| ID    | Criterion                                                                                                                                                           | Covers        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| AC-22 | Each operator approves their own content slate of briefs in one sitting, and that operator’s accepted pieces are selectable by pattern, product, and character. The other operator’s queue is unchanged. | FR-29, FR-30, JTBD-6 |

## 10. Open questions and decisions

### Decisions

| ID   | Decision | Consequence |
| ---- | --- | --- |
| D-03 | One shared queue, no format seats, while the generalist assumption holds.                                                                                                                                                                                  | Superseded for the initial release by D-14. There is still no carousel seat and no video seat. The shared queue returns as FR-42.                                             |
| D-15 | The weekly content slate (JTBD-6, FR-29, FR-30, G6, AC-22) is Later. It is not required before the week-volume commitment. | User decision, 2026-12-14. Discovery build order item 5 placed the slate before publish. This decision keeps that work out of Next. Patterns and lessons in the initial release stay FR-18, FR-19, FR-43, and FR-44. |
| D-19 | The only publish destination for now is TikTok. No other network is in scope. | User answer to Q-04, 2026-12-14. Narrows discovery answer 5 for the current product. FR-40, C10, JTBD-7. DEP-05 is resolved. |

D-02, D-14, D-16, D-28, and D-29 continue to bind this phase. Their canonical text is in [`product-definition.md`](product-definition.md). D-29 narrows FR-47 to optional server-managed key provisioning in a later hosted phase.

### Open questions

Q-01 still blocks committing week targets and is recorded with the [Next phase](next-phase.md). No Later-only open question is recorded.

### Stage exit

**Stage 02 exit is not claimed for the Later phase.** This document records the already approved Later requirements. It does not start design or delivery.

Next: keep Later out of MVP delivery. Phase 1 delivery follows [`mvp-local.md`](../03-solution-design/mvp-local.md).
