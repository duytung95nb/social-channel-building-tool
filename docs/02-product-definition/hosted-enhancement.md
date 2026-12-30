# Product definition — hosted enhancement

Sources: [`IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md), [`CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md), and the MVP definition in [`product-definition.md`](product-definition.md).

Status: **Approved as the enhancement after the desktop MVP** (D-28, 2026-12-15). This phase completes the initial carousel release’s shared-store and cross-operator checks. Design of record for this phase is [`solution-design.md`](../03-solution-design/solution-design.md). That design is currently stale versus remake, lessons, style research, and operator adjustment. The current build remains the [desktop MVP](product-definition.md), designed in [`mvp-local.md`](../03-solution-design/mvp-local.md).

**Phase split (2026-12-30):** Product definition is now one document per phase. [`product-definition.md`](product-definition.md) is the desktop MVP. This document holds the hosted enhancement: shared finished-asset store, shared learning store, Google sign-in, viewing and selecting the other operator’s records, and the 30-day hosted retention date. Requirement IDs, acceptance criteria, and recorded decisions are unchanged.

How to read this document:

- **Fact** — stated in the SOP or recorded as a working-session answer.
- **Assumption** — a planning number or interpretation, marked **(assumption)**.
- **Proposal** — a target this definition recommends, marked **(proposed)**.
- **Decision** — a product choice recorded so later stages can follow it. Canonical MVP decisions stay in [`product-definition.md`](product-definition.md).

This document defines observable behavior for the hosted enhancement. It leaves system structure, vendors-as-architecture, and screen layout to [`solution-design.md`](../03-solution-design/solution-design.md).

## 1. Product summary and target users

The product remains a social content studio staffed around Trân and Trúc (G1). Any Google account can sign in and work as an operator once this enhancement exists (D-25). Trân and Trúc remain the people the channel’s staffing intent names.

In the desktop MVP each operator works on their own computer: own catalog, own queue, own finished assets. This enhancement adds a shared finished-asset store and a shared learning store. Each signed-in operator can view another operator’s products, characters, visual styles, creative patterns, and lessons, and can select one onto a brief (D-16). A brief still applies and loads the submitting operator’s own records unless that brief selects the other operator’s. Selection does not grant edit rights. Jobs and finished assets stay with the creating operator (D-14).

A shared queue, format seats, and a separate product for the channel owner stay out of this phase. The shared queue is Later ([`later-phase.md`](later-phase.md), FR-42). Video, the quality check, and cost visibility stay Next ([`next-phase.md`](next-phase.md)).

MVP carousel behavior — brief, remake, style research, approval mode, studio API keys, and local filing — remains as defined in [`product-definition.md`](product-definition.md). This enhancement adds the shared stores and the cross-operator checks that D-30 deferred from desktop sign-off.

## 2. Problem statement

Discovery problem that this phase traces to:

| ID  | Problem | Evidence |
| --- | --- | --- |
| P5  | Brand locks, prompts, and half-finished pieces are split across two accounts and two chat histories. | SOP cost table (per-person plans); discovery §5 |

The MVP removes copy-paste on each operator’s own computer. This enhancement makes the other operator’s brand records visible and selectable without putting one operator’s jobs on the other’s queue. P1–P4 and P6 remain as recorded in discovery and in the MVP definition.

## 3. Goals, non-goals, and success metrics

### Goals

| ID  | Goal | Priority |
| --- | --- | --- |
| G1  | Keep the channel’s content-production staffing on Trân and Trúc. Any Google account can sign in (D-25). | Staffing intent |
| G2  | Finish a carousel from one creative brief on the operator’s own queue. The brief draws on that operator’s own products, characters, visual style, creative patterns, and lessons unless it selects the other operator’s. | Initial release; hosted enhancement completes the cross-operator half |

Non-goals NG1, NG5, NG12, and NG13 still bind this phase. Their canonical text is in [`product-definition.md`](product-definition.md).

### Success metrics

| ID  | Metric | Target |
| --- | --- | --- |
| M9  | Jobs the other operator can review, regenerate, or accept | None in the initial release |
| M15 | Default working context on a brief | The one product, one character, and visual style applied on the brief, and the creative patterns and lessons loaded with it, are the submitting operator’s own. Those lessons are selected by default. Another operator’s records of those kinds are applied or loaded only when that brief selects them. |

M7, M8, M10, M11, M16, M17, M18, and M19 remain MVP gates in [`product-definition.md`](product-definition.md).

## 4. User journeys and jobs to be done

### JTBD-2. Keep the brand catalog accurate across operators

Priority: **hosted enhancement** for the cross-operator half. The creator’s own catalog path is MVP.

The other operator can view a product, character, visual style, pattern, lesson, or stored post style prompt and can select it on a brief (FR-45). They cannot edit it in this release. Their own default set does not gain it as a record they created. A stored post style prompt is not applied until that brief selects it (Q-22).

### JTBD-3. Reuse a creative pattern or a lesson the other operator created

Priority: **hosted enhancement** for selection of the other operator’s records. Default-own selection is MVP.

A brief loads the other operator’s pattern or lesson only when that brief explicitly selects it (FR-19, FR-44). Selecting it does not make it part of the selector’s default set. The other operator can see a lesson and cannot edit or remove it.

JTBD-1, JTBD-8, and JTBD-9 remain as defined in the MVP document. Selecting another operator’s records on those journeys arrives with this enhancement.

## 5. Functional requirements

These requirements already exist. The desktop MVP implements the local, own-record reading. This enhancement implements the shared-store and cross-operator reading (D-28, D-30).

| ID | Enhancement reading | Trace |
| --- | --- | --- |
| FR-02 | Both operators can view every product record. Catalog products are packaged goods (D-52). The default product on a brief is one this operator created, unless the brief selects another operator’s record. The other operator cannot edit a record they did not create. | D-16, D-28, D-52 |
| FR-03 | Same visibility, default, and edit rule as FR-02, for a character. | D-16, D-28 |
| FR-04 | Both operators can view every style. The other operator cannot edit a style they did not create. A brief may select the other operator’s style. | D-16, D-23, D-28 |
| FR-12 | The finished-asset folder is grouped by operator. In this enhancement the shared store holds those groups. The other operator does not receive the job. | D-14, D-18, D-28 |
| FR-16 | The other operator cannot save over or remove a record they did not create. A later brief by the other operator that selects the edited record uses the new version. | D-07, D-16 |
| FR-18 | Both operators can see every pattern. Adding a pattern does not grant the other operator the creator’s jobs or finished assets, and does not let them edit the pattern. | D-16 |
| FR-19 | An approved pattern created by the other operator stays out of generation context unless the brief explicitly selects it. | D-16, D-04 |
| FR-43 | Both operators can view every lesson. The other operator cannot edit or remove a lesson they did not create. | D-16, D-47 |
| FR-44 | A lesson created by the other operator stays out of that context unless the brief explicitly selects it. | D-16, D-37 |
| FR-45 | That operator can view the other operator’s products, characters, and style and select any of them for this brief. The next default brief uses the submitting operator’s own records again. | D-16 |
| FR-60 | Both operators can view a stored post style. The other operator cannot edit it. | D-16, D-43 |

Canonical requirement text for these IDs remains in [`product-definition.md`](product-definition.md). This table records which part of each requirement waits for the enhancement.

## 6. Non-functional requirements

| ID | Requirement | Trace | Test |
| --- | --- | --- | --- |
| NFR-05 | Any Google account can sign in and become an operator (D-25). Each account’s queue and finished assets stay private to that account. Any signed-in operator can view products, characters, visual styles, creative patterns, and lessons. A brief applies and loads the signed-in operator’s own records of those kinds unless that brief selects another operator’s (D-16, FR-19, FR-44, FR-45). | D-25, D-14, D-16 | A Google account that was never invited can sign in. A product saved on one account is visible on another and is absent from the other account’s default brief. A job created on one account is absent from the other account’s queue. |
| NFR-09 | A product, character, style, or lesson edit that does not show who saved it, when, and which field, to both operators, is a failed edit. Only the creator can save that edit in the initial release. A lesson removal by its creator is recorded the same way (D-47, FR-43). | FR-16, D-16, D-47 | Each save has an operator and a time visible to both operators. The other operator can view the record and cannot save over it. A removed lesson is absent from the creator’s later default brief. |

NFR-06’s cross-operator half — a default brief does not send the other operator’s brand locks, patterns, or lessons — is accepted with this enhancement.

## 7. Scope

### Hosted enhancement

D-28 splits the initial release into a local run option and this hosted enhancement. This phase adds:

- A shared finished-asset store, still grouped by the creating operator (D-18, FR-12).
- A shared learning store: viewing and selecting the other operator’s products, characters, visual styles, creative patterns, lessons, and stored post styles (D-16).
- Google sign-in (D-25, NFR-05).
- The 30-day hosted retention date for Accepted or Dropped jobs (D-26).
- The cross-operator portions of AC-02, AC-04, AC-05, AC-11, AC-12, and AC-14.

The requirements in the MVP document stay in force. Video stays Next. The weekly content slate, publish, and the shared queue stay Later.

### Excluded from this phase

A shared queue in which one operator finishes the other’s job (FR-42). Editing a record the other operator created. Google sign-in does not add a channel-owner role. Server-managed key provisioning stays Later (FR-47).

## 8. Constraints, dependencies, and risks

### Constraints

| ID | Constraint | Source |
| --- | --- | --- |
| C11 | A brief applies one product, one character, and one visual style the submitting operator stored or just created, and loads that operator’s creative patterns and lessons. Another operator’s record of those kinds is used only when that brief selects it. | D-16, D-23, D-37, D-47, NG12 |
| C13 | The first build is one Electron app. A shared finished-asset store and a shared learning store are this next enhancement (D-28). | User decision, 2026-12-15 |

C12 and D-29 still apply: each operator manually enters the studio API keys. FR-47 is not this phase.

### Dependencies

Import of local MVP data into the shared stores is a design concern recorded in [`solution-design.md`](../03-solution-design/solution-design.md) and [`mvp-local.md`](../03-solution-design/mvp-local.md). This definition does not add a new dependency ID.

### Risks

| ID | Risk | What this definition does about it |
| --- | --- | --- |
| R4 | Same-looking channel, and one operator’s records entering the other’s finished assets by default. | D-16 and NG12. Default generation uses the submitting operator’s own records. The other operator’s records enter only when a brief selects them. |

## 9. Acceptance criteria

**Hosted sign-off (D-28, D-30).** The enhancement must demonstrate the cross-operator portions of AC-02, AC-04, AC-05, AC-11, AC-12, and AC-14. Desktop sign-off defers only those checks. The first-launch folder check is desktop-only; hosted filing still requires the shared store.

| ID | Enhancement check | Covers |
| --- | --- | --- |
| AC-02 | The other operator can view but not edit the product, and their default brief excludes it. | FR-06, FR-16, FR-45, NFR-03 |
| AC-04 | A selected product from another operator is on the file. That other operator neither receives the file nor can open the job. | FR-12, M10, D-16, D-18 |
| AC-05 | The operator who did not create the job can see the creator’s products, characters, visual style, creative patterns, and lessons, and those records are absent from their default brief. | FR-01, FR-18, FR-19, FR-43, FR-45, M9, M15 |
| AC-11 | Selecting the other operator’s pattern on one brief includes it for that brief; the next default generation excludes it. | FR-18, FR-19, M15 |
| AC-12 | The other operator’s product, style, and lesson are visible. The default brief excludes them until selected. The other operator cannot edit or remove them. | FR-43, FR-44, FR-45, M15, NG12, D-47 |
| AC-14 | The other operator can view a newly created style and cannot edit it. | FR-02, FR-04, D-23 |

Canonical acceptance text remains in [`product-definition.md`](product-definition.md). Desktop MVP acceptance is AC-01–AC-14 local portions, AC-25, AC-27, AC-28, AC-29, AC-30, AC-31, and AC-32.

## 10. Open questions and decisions

### Decisions

| ID | Decision | Consequence |
| --- | --- | --- |
| D-16 | When an operator works, the brief applies and the generation loads that operator’s own products, characters, visual style, created creative patterns, and lessons learned. The other operator’s records of those kinds are visible, and this brief can select them. Selection does not change who created the record, does not allow the selector to edit it, and does not add it to the selector’s default set. | User decision, 2026-12-14. The MVP ships the default-own half. This enhancement ships viewing and selecting. |
| D-25 | Any Google account can sign in and use the app as an operator. The first sign-in creates that operator. Each account keeps its own queue and finished assets (D-14, FR-01). Catalog visibility in D-16 applies to every other signed-in operator. | User decision, 2026-12-15. Arrives with this enhancement (D-28). |
| D-26 | An in-app job, including its script, prompts, and slide drafts, stays readable to its creator for 30 days after it is Accepted or Dropped. The app shows that removal date on the queue, the job, the finished-asset list, and in settings. The filed output from FR-12 stays in that operator’s finished-asset group. | User decision, 2026-12-15. The 30-day hosted retention date arrives with this enhancement (D-28). Until then, accepted files stay on that computer until the operator deletes them. |
| D-28 | The first build is a separate desktop app, not the hosted studio. Centralized outputs and centralized learning are this next enhancement. Google sign-in (D-25) and the 30-day hosted retention date (D-26) arrive with that enhancement. | User decision, 2026-12-15. Sequences the initial release. Canonical full text is in [`product-definition.md`](product-definition.md). |
| D-30 | Passing the local portions of AC-01–AC-14 on isolated profiles is the Phase 1 acceptance gate. The full checklist retains the shared-record checks for this enhancement. | Desktop MVP review, 2026-12-15. Canonical text is in [`product-definition.md`](product-definition.md#desktop-mvp-review). |

### Open questions

No enhancement-only open question is recorded. Q-11, Q-19, Q-20, and Q-25 are answered in the MVP definition (D-52–D-55). Q-01, Q-05, and Q-10 remain with the Next phase.

### Stage exit

**Stage 02 exit for the hosted enhancement remains the 2026-12-15 initial-release approval, sequenced by D-28.** This document does not reopen that approval. [`solution-design.md`](../03-solution-design/solution-design.md) is stale versus remake, lessons, style research, and operator adjustment and is not the Phase 1 design of record.

Next: keep Phase 1 delivery on [`product-definition.md`](product-definition.md) and [`mvp-local.md`](../03-solution-design/mvp-local.md). Revise the hosted design in a later stage-03 task before this enhancement is built.
