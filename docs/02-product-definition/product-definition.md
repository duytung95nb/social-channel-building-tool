# Product definition — desktop MVP

Sources: [`IdeationDiscovery.md`](../01-ideation-discovery/IdeationDiscovery.md), [`CreateProductProcess.md`](../01-ideation-discovery/CreateProductProcess.md). The SOP is the observed hair-care content workflow. Decision D-13 says the brand catalog is not limited to that category.

Status: **Approved for the desktop MVP** (initial carousel release approved 2026-12-15; D-28 sequences the Electron app first). Downstream design for this phase is [`mvp-local.md`](../03-solution-design/mvp-local.md). Approval covers the requirements and [acceptance criteria](#mvp-acceptance), not delivery or test results.

**Phase split (2026-12-30):** Product definition is one document per phase, at this same folder level. This file is the **desktop MVP**.

| Phase | Product definition | Downstream design |
| --- | --- | --- |
| Desktop MVP (this document) | [`product-definition.md`](product-definition.md) | [`mvp-local.md`](../03-solution-design/mvp-local.md) |
| Hosted enhancement | [`hosted-enhancement.md`](hosted-enhancement.md) | [`solution-design.md`](../03-solution-design/solution-design.md) |
| Next — video, quality check, cost | [`next-phase.md`](next-phase.md) | Not yet designed |
| Later — slate, publish, shared queue | [`later-phase.md`](later-phase.md) | Not yet designed |

Later-phase requirements live in the sibling documents. Cross-operator viewing and selection remain recorded here as approved requirement text; D-28 and D-30 place those checks in the hosted enhancement.

**Wording cleanup (2026-12-30):** Duplicate restatements were removed. Requirement IDs, scope, metrics, and recorded decisions are unchanged. Current behavior is in sections 5 and 6. Sign-off checks are in section 9. Decision history is in section 10.

**Open-question answers (2026-12-30):** Q-11, Q-19, Q-20, and Q-25 are answered. The catalog supports packaged goods only (D-52). A remake brief does not record an operator confirmation of source-media rights (D-53). The operator can provide remake source media from another channel (D-54). One style-research run has no maximum post count (D-55). Q-20’s product answer does not record a provider-acceptance test; R9 and VAL-16 still cover that risk.

How to read this document:

- **Fact** — stated in the SOP or recorded as a working-session answer.
- **Assumption** — a planning number or interpretation, marked **(assumption)**. It is not a measured baseline.
- **Proposal** — a target this definition recommends, marked **(proposed)**. It is not an acceptance gate until the evidence named next to it exists.
- **Decision** — a product choice recorded in section 10 so later stages can follow it.
- **Current behavior** — the requirement tables. Other sections cite those IDs.

This document defines observable behavior for the desktop MVP. It leaves system structure, vendors-as-architecture, and screen layout to [`mvp-local.md`](../03-solution-design/mvp-local.md). Where the current SOP names a tool or a prompt habit, that name is a production constraint the content workflow has to carry, recorded in section 8.

## 1. Product summary and target users

The product is a social content studio. Trân and Trúc are the content producers (operators) it is staffed around. In the desktop MVP each operator works their own production jobs on their own computer: own queue, own catalog, own finished assets (D-14, D-28). They brief a piece, pick one product and one character and one visual style, and accept or send back the result (G2, JTBD-1). Hair-care is the workflow the SOP records, not a catalog limit (D-13). Catalog products are packaged goods (D-52).

A finished piece is a carousel filed in the creating operator’s local finished-asset folder (D-18, D-32). The desktop MVP also remakes a saved carousel (D-36, JTBD-8) and stores a style prompt for each downloaded post the operator attaches (D-45, JTBD-9). Approval mode is the default run (D-49). Anthropic and OpenAI calls use the studio keys each operator enters during setup (D-29). Viewing and selecting the other operator’s records waits for the [hosted enhancement](hosted-enhancement.md).

The studio is staffed around those two content producers. Both are generalists **(assumption)**. There is no carousel seat and no video seat. The channel owner feels the result as insufficient posting volume and has no separate role in the initial release **(assumption)**.

The first build is a separate desktop app (D-28). A shared finished-asset store, a shared learning store, Google sign-in (D-25), and viewing or selecting the other operator’s records wait for the [hosted enhancement](hosted-enhancement.md). Video, the quality check, and cost visibility are [Next](next-phase.md). The weekly content slate and publish are [Later](later-phase.md).

## 2. Problem statement

The observed content-production loop, written up from hair-care work, is: find references on Douyin, TikTok, and RedNote → Claude writes the script and prompts → ChatGPT or Higgsfield generates → a person checks character, product, and story → fix and, for video, cut in CapCut. That loop produces pieces the operators will post. It also caps them, because the person is the integration between tools, the brand lock lives in a chat, and every extra generation becomes another creative review. A piece for any other packaged catalog product goes through this same loop (D-52). Volumes, keywords, and failure notes in discovery are evidence from the hair-care work. They are not yet evidence for other product types.

Discovery problem spots, which the requirements below trace to:

| ID  | Problem                                                                                        | Evidence                                              |
| --- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| P1  | Research starts over for every piece. A good creative pattern stays trapped in one chat.       | SOP step “Tìm nội dung tham khảo”; discovery §1       |
| P2  | The operator carries context between Claude, ChatGPT, Higgsfield, and CapCut.                  | SOP handoffs; discovery §2                            |
| P3  | Pack, face, anatomy, scene order, and copyright problems are found after generation spend.     | SOP repair rules and the copyright note; discovery §3 |
| P4  | Videos over ~10 seconds break and are repaired by hand in CapCut.                              | SOP video note; discovery §4                          |
| P5  | Brand locks, prompts, and half-finished pieces are split across two accounts and two chat histories. | SOP cost table (per-person plans); discovery §5       |
| P6  | Creative judgment is real and unpublished, so a batch cannot be reviewed inside a short review pass. | Discovery §6. Rejection rate is explicitly deferred.  |

The desktop MVP removes the copy-paste loop on carousels for each operator on their own computer (P2, M7, D-28). Per-piece reference hunting stays out (NG7). Video, video remake, and the automated quality check are [Next](next-phase.md). The weekly content slate, publish, the shared queue, and server-managed key provisioning are [Later](later-phase.md).

## 3. Goals, non-goals, and success metrics

### Goals

| ID  | Goal | Priority |
| --- | --- | --- |
| G1  | Keep the channel’s content-production staffing on Trân and Trúc. Any Google account can sign in (D-25). | Staffing intent |
| G2  | Finish a carousel from one creative brief on the operator’s own queue, with the brief’s featured product and character kept through the finished asset (D-51, FR-06). | Initial release |
| G4  | Keep human time on the creative calls already listed in discovery: theme, pattern approval, brand-lock changes, accept / regenerate / drop, and failures the quality check has not seen (D-49). | Outcome |
| G7  | Remake a source carousel from another social channel so the finished file carries the brief’s product and character, and the source character and product are gone. Video remake is the same goal on the Next video path. | MVP for carousel; Next for video |
| G8  | Take downloaded posts the operator attaches and store a style prompt for each attached post so later work can reuse that look (D-45, FR-58). | MVP (D-43, D-45, Q-21) |

G3 and G5 are [Next](next-phase.md). G6 is [Later](later-phase.md). G7’s video half is Next.

### Non-goals

| ID   | Non-goal | Why it is out |
| ---- | --- | --- |
| NG1  | Split the queue into a carousel seat and a video seat. | D-20. Adding an operator account by Google sign-in is in scope (D-25). Q-06 is answered: the original operators run both formats. The first phase still builds carousel only. |
| NG2  | Grow video by 20×. Video’s planning multiple is 5× (about 20 → 100 a week). | Discovery growth split. |
| NG3  | Set a rejection (kill) rate or a send-back quota. | Working-session answer 4. Track send-backs. Do not target them. |
| NG4  | Publish to TikTok or any other network in the initial release. | Working-session answer 5. Production ends at the finished-asset folder until the later phase. |
| NG5  | Accept a piece, or approve a hook, without an operator. | Creative judgment stays with the two people. |
| NG6  | Keep another brand’s logo, pack, face, or source frames in an accepted piece, or store those frames as a catalog, pattern, lesson, or style asset. A remake job may hold operator-supplied source media as that job’s input (D-35). A style-research run may hold operator-attached posts as that run’s input (D-45). | SOP copyright failures; discovery direction A; D-35; D-45. |
| NG7  | Search Douyin, TikTok, or RedNote once per piece, or fetch a remake source from those networks. Style research from downloaded posts the operator attaches is a separate stage (D-45). | P1. The library is the finished-asset folder. A remake starts from media the operator already saved (D-35). |
| NG8  | Remove CapCut. | An operator can still pull a video out and cut it. CapCut is no longer the default ending of every video once assembly exists (Next). |
| NG9  | Treat one hero SKU and one face as the catalog. | About 30 products and 30 characters **(assumption)**. |
| NG10 | Replace the SOP’s carousel instructions or the 14-layer video prompt with a shorter prompt style. | Discovery risk: if the workflow simplifies those habits, the operators return to a side chat and P2 comes back. |
| NG11 | Limit the catalog, topics, or reference search to hair-care. | D-13. The SOP’s hair keywords are the observed fixture for the current workflow. |
| NG12 | Apply or load another operator’s products, characters, visual style, creative patterns, or lessons when the brief did not select them. | D-16. |
| NG13 | Bundle or hardcode Anthropic or OpenAI API keys in the installer, release artifact, or published source code, or automate consumer ChatGPT/Claude web subscriptions. | D-29 (supersedes D-17). |
| NG14 | Support a catalog product that is not a packaged good. | D-52. The appearance lock for this release is the SOP’s pack shot, label, and size (FR-02). |

### Success metrics

Baselines below come from discovery’s planning table for the observed workflow. The 100-piece week, the 80/20 mix, and the ~70 minute sketch are **(assumption)** until the time log in Q-01. M1–M3 are studio-wide totals. Adding other product types does not multiply those totals.

Week-volume outcome metrics M1–M3 and review-time metric M5 are [Next](next-phase.md). Content-slate time M6 is [Later](later-phase.md). They are not MVP gates.

**MVP metrics. These are acceptance gates for the desktop carousel studio.**

| ID  | Metric | Target |
| --- | --- | --- |
| M4  | Operators | 2 |
| M7  | Cross-tool prompt pastes required to finish one carousel | 0 |
| M8  | Accepted carousels whose filed product and character match the brief, and whose slides show that pair wherever the story places them | 100% of accepted carousels |
| M9  | Jobs the other operator can review, regenerate, or accept | None in the initial release |
| M10 | Accepted carousels present as a file in the creating operator’s finished assets, with product, character, format, and creator recorded | 100% of accepts |
| M11 | Send-backs and regenerations with a recorded reason | 100% of those actions. No numeric target (NG3). |
| M15 | Default working context on a brief | The one product, one character, and visual style applied on the brief, and the creative patterns and lessons loaded with it, are the submitting operator’s own. Those lessons are selected by default. Another operator’s records of those kinds are applied or loaded only when that brief selects them. |
| M18 | Step lesson context on generation | Each generate-prompt call and each generate-final-output call receives the selected lessons for that step, including notes of what was done correctly. A lesson for one step is absent from the other step’s call. |
| M16 | Anthropic and OpenAI API calls use manually entered studio API keys with operator attribution | 100% of calls use the Anthropic and OpenAI API keys manually entered in Settings (zero keys bundled in installer/source) and record the submitting operator (`ownerId`) and key fingerprint (D-29). |

**Watched figures with no target yet.**

| ID  | Figure | Planning note |
| --- | --- | --- |
| M12 | Send-back rate on the human review pass | Track. Do not set a goal (NG3). |
| M13 | Higgsfield credits / week | SOP frames ~1,000 credits as about 5 videos over 10 seconds including repairs. At that framing, ~20 videos/week is on the order of 4,000 credits, and 100 videos/week is on the order of 20,000 **(assumption)**. Visible before video scale (FR-31). Not a cap. |
| M14 | Image generations per accepted carousel | Count them. Carousel volume is the larger generation bill. No budget is set in this document. |
| M17 | Accepted carousel remakes whose filed product and character match the brief, and whose source character and product are absent | 100% of accepted carousel remakes. MVP, with AC-25 |
| M19 | Style-research runs that store one style prompt per attached post, with each default or adjusted criterion described in 200 to 300 words | 100% of completed style-research runs that have at least one attached post. MVP, with AC-28 |

## 4. User journeys and jobs to be done

Jobs that stay with the operators, from discovery: choose the theme, approve or reject a creative pattern, approve brand-lock changes, accept / regenerate / drop a finished piece, and escalate a failure the quality check has not seen.

### JTBD-1. Brief a carousel and complete creative review

Priority: **Now**. Traces to P2, G2.

1. The operator creates a carousel brief on their own queue (FR-05, FR-45, D-31). A pattern note and a source link are optional (FR-13). Selecting another operator’s records comes with the [hosted enhancement](hosted-enhancement.md).
2. The job stores the product, character, and style snapshot (FR-06).
3. The workflow writes the slide script, per-slide prompts, and slide images, using the brief’s pattern and lesson context (FR-07, FR-19, FR-44).
4. The default run waits for script approval. The operator may switch that run to automatic mode (FR-08, FR-63).
5. A contact sheet appears. The operator accepts, regenerates marked slides, or drops the piece, with a reason (FR-09, FR-10, FR-14, NG5).
6. Accept writes the piece into that operator’s finished assets (FR-12).

### JTBD-2. Keep the brand catalog accurate

Priority: **Now**. Traces to P3, direction C.

The operator adds or edits a packaged-good product, a character, or a visual style they created (FR-02, FR-03, FR-04, FR-16, D-23, D-52). Jobs already briefed keep the snapshot they captured (D-07). A stored post style prompt is another visual style the operator can select (Q-22, JTBD-9).

### JTBD-3. Reuse a creative pattern or a lesson the operator created

Priority: **Now**. Traces to P1, P3, D-16.

The operator adds an approved creative pattern (FR-18) or manages lessons they created (FR-43, D-47). A brief loads the submitting operator’s patterns and lessons by default (FR-19, FR-44).

JTBD-4 and JTBD-5 are [Next](next-phase.md). JTBD-6 and JTBD-7 are [Later](later-phase.md).

### JTBD-8. Remake a piece from another social channel

Priority: **Now** for carousel remake in the desktop MVP (D-36). Video remake is **Next**. Traces to P1, P2, SOP research and Genjutsu replacement, D-35.

The operator saves source media themselves, including media from another social channel, and starts a remake on their own queue (FR-48, FR-51, D-54). The remake brief does not ask the operator to confirm they may use that source (D-53). The workflow produces a new piece with the brief’s product and character (FR-49, FR-52, FR-53). When a style prompt was written from that input carousel, the remake topic is already filled (FR-62). Run mode follows FR-63. A remake does not search or download from Douyin, TikTok, or RedNote (NG7). Style research is JTBD-9.

### JTBD-9. Store a style prompt for each downloaded post

Priority: **Now**, in the desktop MVP (D-43, D-45, Q-21). Traces to P1, G8, SOP “Tìm nội dung tham khảo”.

1. The operator attaches downloaded clips and carousels. One run has no maximum post count (FR-54, FR-57, D-55).
2. The operator can adjust the criteria. Defaults follow FR-58 and [Default style-research criteria](#default-style-research-criteria-d-50) (FR-59, D-50).
3. The studio writes one style prompt per attached post (FR-58). A carousel also fills the remake topic (FR-62).
4. The studio stores each prompt against the attached post (FR-60, FR-61).
5. A later brief uses a stored post style prompt only when the operator selects it (Q-22, FR-04). Run mode follows FR-63. Per-piece hunting stays out (NG7).

## 5. Functional requirements

This document’s requirements are the desktop MVP. Next requirements are in [`next-phase.md`](next-phase.md). Later requirements are in [`later-phase.md`](later-phase.md). Cross-operator viewing and selection ship with [`hosted-enhancement.md`](hosted-enhancement.md) (D-28, D-30).

Current behavior lives in these tables. Sign-off checks are in section 9. Decision history is in section 10.

### MVP — desktop carousel studio

| ID    | Requirement | Trace | Test |
| ----- | --- | --- | --- |
| FR-01 | Each operator has their own queue of the production jobs they created. Review, regenerate, retry, accept, and drop are available to the operator who created the job. | D-14. Supersedes the shared-queue reading of answer 6 and direction F for this release. | Trúc cannot open, review, regenerate, retry, accept, or drop a job Trân briefed. Trân can do those actions on that job. |
| FR-02 | Each operator has their own product records, one per packaged good they choose to feature, hair-care or otherwise (D-13, NG11, D-52, NG14). A record stores a name, a product type the operator writes, an appearance lock, and its creator. The release does not ship a fixed list of product types (D-23). The lock is the SOP’s pack shot, label, and size. A product that is not a packaged good is out of this release. Planned count is about 30 **(assumption)** from the observed workflow, per operator. The release supports adding records up to at least that count, including packaged products outside hair-care. Both operators can view every product record. The default product on a brief is one this operator created, unless the brief selects another operator’s record (FR-45). The other operator cannot edit a record they did not create. | Direction C, answer 3, D-13, D-16, D-52 | Trân sees a packaged product Trân saved that is not a hair-care item, and can brief it. Trúc can view that record and cannot edit it. Trúc’s default brief does not apply it. A hair-care packaged product saves and briefs the same way for its creator. A product record missing pack shot, label, or size does not save. |
| FR-03 | Each operator has their own character records, one per character: name, face, hair, wardrobe, and creator. Hair on this record is the character’s appearance, including on a piece whose product is not hair-care. Planned count is about 30 **(assumption)**, with the same capacity rule as FR-02. Both operators can view every character record. The default character on a brief is one this operator created, unless the brief selects another operator’s record (FR-45). The other operator cannot edit a record they did not create. | Direction C, answer 3, D-16 | Same visibility and edit test as FR-02 for a character. The creator can pair that character with a non-hair-care product they apply on a brief. |
| FR-04 | An operator can store more than one visual style and can create a new style. A style is a look they can select, separate from their character records and from the product type. A brief applies exactly one style: one of the submitting operator’s stored styles, a stored post style prompt they select, or a new style they create and save, unless the brief selects the other operator’s style (FR-45, D-23, Q-22). A stored post style prompt is not applied until that brief selects it. Both operators can view every style. The other operator cannot edit a style they did not create. | Direction C, SOP “phong cách hình ảnh nhất quán”, D-16, D-23, D-43, D-45, Q-22 | Trân creates style S2, selects it on a brief, and that brief uses S2 while Trân’s earlier style S1 stays stored. The character on that brief can still be changed independently. Trúc can view S2 and cannot edit it. After a post style prompt is stored, Trân’s default brief does not apply it. After Trân selects it on one brief, that brief uses it, and Trân’s next default brief does not. |
| FR-05 | A carousel brief requires a topic, exactly one product, one character, one visual style and format carousel. The first brief supports creating the style inline; later briefs can reuse it or select a stored post style prompt (Q-22). Defaults follow FR-45. The brief selects the submitting operator’s lessons by default (FR-44, D-37). A brief still generates when that operator has no creative patterns and no lessons (D-04). A remake brief’s topic follows FR-48 and FR-62. | Direction B, D-04, D-16, D-31, D-37, D-48, Q-22 | With no saved styles, create one during submission and verify the job uses it. Select it again on the next brief. Missing product, character or resolved style prevents generation. A brief whose operator has saved lessons shows those lessons as selected. A stored post style prompt is absent from a brief that did not select it. |
| FR-06 | On submit, the job stores a snapshot of the chosen product record, character record, and style record, including when the chosen record was created by the other operator. Slide generation receives that product image and that character reference so the brand pair stays locked. The featured product and character appear on the slides the story assigns them to, which may be several slides across the carousel (D-51). When they appear, the pack and face match the snapshot. A slide whose story beat does not feature them is not required to show them. | P3, direction C, brand-asset drift risk, D-16, D-51, G2 | On the contact sheet, the featured product and character appear on the slides the story places them on, and those appearances match the snapshot. A later edit to the source record leaves this job’s snapshot unchanged. A brief that selected the other operator’s product snapshots that product. |
| FR-07 | From a carousel brief, the workflow produces the slide script, the per-slide image prompt, and the slide images. The operator does not copy the prompt into a second tool. The pattern context loaded with that generation is FR-19, and the lesson context for each generation step is FR-44. Anthropic (Claude) and OpenAI calls on that job use the studio keys in FR-46. Script and prompt instructions follow the carousel template in `CreateProductProcess.md`: story about the topic, per-slide content and image, consistent character and visual style. The result is an ordered TikTok carousel, the typical form for that network, shaped to stay friendly to TikTok’s algorithm (D-21). This document does not set a slide count and does not encode a ranking rule. The ~8 slide figure in discovery stays a timing sketch. | P2, direction B, NG10, FR-19, FR-44, D-21, D-29 | One submitted brief yields an ordered multi-slide contact sheet. The test does not require exactly 8 slides. No step in the tested path asks the operator to paste a prompt into ChatGPT. |
| FR-08 | The default run is approval mode (FR-63). After the script is ready, the job waits for the operator to adjust and approve the script before images are generated. The operator may switch that run to automatic mode, which generates images after the script is ready and then presents the contact sheet. Accept still requires the operator in both modes (NG5). | Direction B, D-08 revised by D-49, G4 | A default brief waits for script approval before images. A brief switched to automatic mode reaches a contact sheet with no script-approval step. Neither mode accepts the piece without the operator. |
| FR-09 | On a contact sheet the operator can accept the piece, mark one or more specific slides to regenerate, or drop the piece. | “What stays with the two people” | Each of the three actions is available on a generated carousel and changes the job state accordingly. |
| FR-10 | Regenerating marked slides keeps the job’s product, character, and style snapshot, and regenerates those slides. Unmarked slides on that job stay as they are. The operator may attach a short correction note; the workflow applies it to the marked slides’ prompts. | SOP “chỉnh prompt của slide đó và tạo lại” | Marking slide 3 returns a new contact sheet where only slide 3 was regenerated, still with the same product snapshot. |
| FR-11 | Eight carousel jobs can be in generation at the same time. Within a job, the operator is not required to start each slide by hand. Generation latency is the ordinary latency of the platforms the operators already use (C8). It is measured after release. This document does not set a faster latency (D-22). | D-22; SOP wait of 5–10 minutes per image | One operator starts eight carousel jobs. All eight are in generation together, and all eight reach a contact sheet. Starting the eighth does not stop the first. |
| FR-12 | Accept writes the carousel into the creating operator’s finished assets. The stored piece records product, character, format, accept time, creating operator, and the pattern and lesson context loaded for that brief, including any record selected from the other operator. The other operator does not receive the job. The finished-asset folder is grouped by operator: the file is stored in the creating operator’s group (D-18). | Answer 7, D-14, D-16, D-18 | After accept, the creating operator opens the piece from their own group and reads the product, character, creator, and loaded patterns and lessons off it. A product selected from the other operator is the product on the file. The other operator’s group does not contain that file, and they cannot open the job. |
| FR-13 | A brief may include a pattern note (hook, story shape, visual style, product moment) and a source link. When present, the accepted piece stores them. The release has no feature that saves another brand’s frames, logo, or pack as a reference asset. | P1, direction A, NG6 | A brief with a note and a URL stores both on the accepted piece. The release offers no “save source frames” action. |
| FR-14 | Regenerating, dropping, or sending back records a reason: pack, face, hands, story, copyright, or other. | M11, NG3, discovery’s time-log reasons | An action without a reason does not complete. The reason is visible on the job afterward. |
| FR-15 | A generation that fails stays on the creating operator’s queue, with the failure visible. That operator can retry it or drop it. | D-14 | A forced failure remains listed for its creator and can be retried or dropped by that operator. It is absent from the other operator’s queue. |
| FR-16 | Saving a product, character, style, or lesson record is an explicit edit by its creator and records who saved it and when **(assumption: attribution)**. The edit applies to briefs submitted after the save that apply or load that record. Removing a lesson the creator created is the same kind of explicit action (D-47, FR-43). The edit or removal does not rewrite another operator’s records, and the other operator cannot save over or remove a record they did not create. | Direction C, D-07, D-16, D-47 | Edit a pack shot, submit a new brief that uses that product, and confirm the new brief uses the new shot while an older in-flight job keeps the previous snapshot. The other operator can view the new shot and cannot save over it. Their own product records are unchanged. Update a lesson, submit a new brief, and confirm the new brief loads the updated lesson while an older in-flight job keeps the previous lesson snapshot. |
| FR-17 | A piece becomes accepted when its creating operator accepts it. The initial release’s end state is the file from FR-12. Posting is a manual act outside this release. | NG4, NG5, D-02 | Accept is the creating operator’s control. The tested release has no publish action. |
| FR-18 | Both operators can add an approved creative pattern, and both can see every pattern. A pattern records its creator, hook, story shape, visual style, product moment, and an optional source link. It stores no frames, logo, or pack from another brand. Adding a pattern does not grant the other operator the creator’s jobs or finished assets, and does not let them edit the pattern. This is the pattern case of D-16. | P1, D-16, NG6 | Trúc sees a pattern Trân added, with Trân recorded as creator. Trúc cannot edit it. Trúc does not see Trân’s queue or finished assets from that action. |
| FR-19 | The default pattern context for a generation is the approved creative patterns created by the operator who submitted the brief. An approved pattern created by the other operator stays out of that context unless the brief explicitly selects it. A selection applies to that brief. It leaves the pattern’s creator unchanged, and the submitting operator’s later default briefs exclude it again. A brief still generates when that operator has no approved patterns. Products, characters, visual style, and lessons follow the same default-then-select rule (FR-44, FR-45). | D-16, D-04 | The studio holds pattern A created by Trân and pattern B created by Trúc. Trân’s default brief includes A and excludes B. After Trân selects B on one brief, that brief includes B, and Trân’s next default brief excludes B. An operator with no approved patterns can still generate. |
| FR-43 | An operator can add, update, and remove a lesson they created (D-47). A lesson records: a short note of what was done correctly to repeat, or what to avoid; the generation step the lesson applies to (generate prompt, or generate final output); a reason (pack, face, hands, story, copyright, or other); and the creator and time. A lesson is not a creative pattern. A pattern describes a story to reuse. A lesson states a practice that worked on that step, a constraint to apply, or a mistake to avoid. Saving a regeneration, drop, send-back, or accept does not create a lesson **(assumption: the operator saves a lesson explicitly)**. Both operators can view every lesson. A lesson stores no frames, logo, or pack from another brand. The other operator cannot edit or remove a lesson they did not create. Adding, updating, or removing a lesson does not grant the other operator the creator’s jobs or finished assets. A removed lesson is absent from later default briefs. Jobs already briefed keep the lesson snapshot they captured (D-07, FR-16). | P3, P6, D-16, D-37, D-47, NG6 | Trúc sees a lesson Trân saved, with Trân as creator, the named step, and cannot edit or remove it. Trân updates that lesson’s note, then removes it. A later default brief by Trân does not select the removed lesson. A send-back or an accept on Trân’s job does not by itself add a lesson. The lesson contains no stored frames. Trúc does not see Trân’s queue or finished assets from that action. A save with no step named does not complete. |
| FR-44 | The default lesson context for a generation is the lessons created by the operator who submitted the brief, and those lessons are selected on the brief by default. A lesson created by the other operator stays out of that context unless the brief explicitly selects it. A selection applies to that brief, leaves the lesson’s creator unchanged, and the submitting operator’s later default briefs exclude it again. Each generation step receives the selected lessons for that step: the generate-prompt phase receives prompt-step lessons, and the generate-final-output phase receives output-step lessons. A lesson for one step is not sent to the other step. Prompt rewrite on regenerate is part of the generate-prompt phase. A brief still generates when that operator has no lessons. | D-16, D-37, FR-43 | The studio holds lesson L1 created by Trân and lesson L2 created by Trúc. Trân’s default brief selects L1 and excludes L2. After Trân selects L2 on one brief, that brief includes L2, and Trân’s next default brief excludes L2. An operator with no lessons can still generate. Trân saves prompt-step lesson Lp and output-step lesson Lo. A default brief sends Lp to prompt generation and Lo to image generation, and each call omits the other lesson. |
| FR-45 | A brief applies exactly one product and one character, and one visual style. By default those records are ones the submitting operator created. That operator can view the other operator’s products, characters, and style and select any of them for this brief. The selected record is the one applied on this brief. The next default brief uses the submitting operator’s own product, character, and style again. Selection does not transfer who created the record and does not allow the submitting operator to edit it. Loading every product or every character into one generation is out of scope. | D-16, FR-02, FR-03, FR-04, FR-05 | Trân’s default brief offers Trân’s products and characters and applies Trân’s style. Trân can view Trúc’s product and select it as the one product on one brief. That brief snapshots Trúc’s product. Trân’s next default brief applies Trân’s own product and style. Trân cannot save an edit to Trúc’s product. |
| FR-46 | Every Anthropic (Claude) call and every OpenAI image call for a job uses the studio’s single Anthropic API key and single OpenAI API key (pay-as-you-go official developer APIs), which each operator must manually enter in Settings during setup (D-29, superseding D-17’s per-operator account split). That includes script, slide prompts, image generation, regeneration, and, once video exists, the video prompt and its rewrite. Once style research exists, it also includes the language-model call that writes a post style prompt (FR-58). The installer, release artifact, and published source code never contain API keys; new briefs are blocked until both keys are manually entered and verified. Every call records the submitting operator (`ownerId`) and key fingerprint for usage attribution. The operator still does not paste prompts into a personal chat (M7). Higgsfield and CapCut are outside this requirement. | D-29 (supersedes D-17), C5, NG13, P5, D-45 | A fresh install ships with no API keys and blocks briefing until the operator manually enters the Anthropic and OpenAI API keys in Settings. Trân and Trúc each add the studio’s single Anthropic API key and single OpenAI API key during setup; every generated job uses those keys, records the submitting operator and key fingerprint, and asks for no prompt paste. A style-research prompt write uses the same keys and attribution. |

Carousel remake is MVP (D-36). FR-50 stays Next with video and is recorded in [`next-phase.md`](next-phase.md).

| ID    | Requirement | Trace | Test |
| ----- | --- | --- | --- |
| FR-48 | A remake brief requires operator-supplied source media, a topic, exactly one product, one character, one visual style, and a format that matches the source: carousel or video. The operator can provide that source media from another social channel (D-54). The brief does not record an operator confirmation that they may use the source media (D-53). When the source is a carousel and the studio writes a style prompt from that carousel, the topic is filled from that carousel (FR-62). The operator can change the filled topic before the remake continues **(assumption)**. The desktop MVP accepts carousel source slides only (D-36). Video source waits with FR-50. An optional source link and pattern note may be stored. Defaults follow D-16. The brief does not generate when the source media is missing, when the topic is missing, or when the source format and the chosen format disagree. | P1, P2, D-35, D-36, D-48, D-53, D-54, JTBD-8 | A remake with no attached source media does not generate. A carousel source with format video is rejected. After a style prompt is written from a three-slide input carousel, the remake brief shows a topic filled from that carousel. A complete carousel remake brief stores the source files, the topic, the pair, and the optional link, with no rights-confirmation step. The MVP rejects a video file. |
| FR-49 | From a carousel remake brief, the workflow produces a new ordered carousel. Slide count and order follow the source **(assumption)**. Each new slide uses the brief’s product, character, and style snapshot. The remake script uses the brief topic, including a topic filled under FR-62. The operator does not paste a prompt into a second tool. Lesson context for the remake prompt step and the remake output step follows FR-44. Run mode follows FR-63. Review, regenerate, accept, and drop follow the same operator controls as an original carousel. | D-35, D-37, D-48, D-49, FR-06, FR-09, FR-12, G7 | A three-slide source remake yields a three-slide contact sheet. The filed piece records the brief’s product, character, and topic. The source pack and source face are absent from the accepted slides. |
| FR-51 | Source media for a remake is a job input for that job. The operator can provide that media from another social channel (D-54). The studio copies the files the operator attached. It does not fetch the source from a URL or from Douyin, TikTok, or RedNote. Source media is not saved as a product, character, style, pattern, or lesson. The accepted piece stores the optional source link and a record that the piece was a remake. It does not store the source frames as the finished output. | NG6, NG7, FR-13, D-35, D-54 | Attaching local source files from another channel starts a remake. Pasting only a URL does not fetch media. A pattern record still has no frame upload. The accepted folder contains the new slides or video, not the source files as the piece. |
| FR-52 | An accepted remake shows the brief’s product and character. The source character and the source product are replaced. A remake that still shows the source pack, source face, or another brand’s logo is not a clean accept. Until the quality check exists, the operator makes that call on review (D-34). After FR-26, the quality check applies the same pack and face checks to a remake. | G7, FR-26, D-34, D-35 | An accepted remake whose slides still show the source pack fails this requirement. An accepted remake whose slides show the brief’s pack and face passes. |
| FR-53 | A remake job stays on the creating operator’s queue. Accept files the new piece in that operator’s finished-asset group, with product, character, format, creator, remake flag, and source link when one was given. The other operator does not receive the job. | D-14, D-18, FR-12, D-35 | After accept, the creator opens the remake from their own group and reads the pair, the remake flag, and the source link. The other operator’s group does not contain that file. |

Job states for the desktop MVP: **Briefed**, **Generating script**, **Awaiting script approval** (the default in approval mode, FR-08), **Generating slides**, **Needs review**, **Regenerating**, **Accepted**, **Dropped**, **Failed** (D-27, revised by D-49). **Generating script** is the phase before the script is approved, including a send-back that rewrites the script. **Generating slides** is the phase after that script is approved, or the phase that starts as soon as the script is ready when the run is in automatic mode. The creating operator can act in every state. An Accepted or Dropped job stays readable to that operator for 30 days, and the app shows the removal date on the queue, the job, the finished-asset list, and settings (D-26). The filed output from FR-12 stays in that operator’s finished-asset group. Another operator has no access to the job.

### Style research — MVP (D-43, D-45, Q-21)

These requirements are MVP gates (AC-28). The input is downloaded posts the operator attaches (D-45).

| ID    | Requirement | Trace | Test |
| ----- | --- | --- | --- |
| FR-54 | An operator starts a style-research run by attaching downloaded posts. The run stays on the creating operator’s queue. A run with no attached post does not start. The run has no maximum number of attached posts (D-55). | P1, G8, D-45, D-55, JTBD-9 | Attaching one downloaded post starts a run on that operator’s queue. A run with no attached post does not start. A run with four attached posts also starts. The other operator does not receive that run. |
| FR-55 | *(Superseded by D-45, 2026-12-29.)* Style research has no channel-naming step. | D-45 | A style-research run has no channel-naming step. |
| FR-56 | *(Superseded by D-45, 2026-12-29.)* Style research has no channel-approval step. Attaching a downloaded post is the operator’s choice of what to learn from (NG5). | D-45, NG5 | A style-research run has no channel-approval step. Prompt writing starts from the posts the operator attached. In approval mode, prompt writing still waits for the operator to approve the current criteria (FR-59, FR-63). |
| FR-57 | The operator attaches downloaded clips and carousels. Each attached post is kept for style writing (D-45). A URL alone does not attach a post. One style-research run has no maximum number of attached posts (D-55). | D-45, D-55, JTBD-9, NG5 | Attaching 3 clips or carousels yields 3 posts for style writing. Attaching 4 clips or carousels yields 4 posts for style writing. Pasting only a URL attaches nothing. |
| FR-58 | From each attached post, the studio writes one style prompt for that post. Three attached posts yield 3 style prompts. Four attached posts yield 4 style prompts. The studio does not blend those posts into one prompt (D-43). There is no maximum post count on the run (D-55). The default criteria are Camera & POV, Human & behavior, Scene & physics, Capture style, Product interaction, Variation & continuity, and Native editing. Each default criterion asks the prompt to describe the explanation recorded for that name in [Default style-research criteria](#default-style-research-criteria-d-50) (D-50). The operator can add, remove, and update those criteria (FR-59). Each criterion in that prompt is 200 to 300 words. When the attached post is a carousel, writing the style prompt also writes the remake topic (FR-62). The operator does not paste the posts into a second tool. Language-model calls use FR-46. | D-43, D-45, D-46, D-48, D-50, D-55, G8, M19, NG10 | A completed prompt for one attached post contains those seven headings by default, each default section follows the recorded explanation for that heading, and a word count of each criterion section is between 200 and 300 inclusive. A run with 3 attached posts stores 3 such prompts. A run with 4 attached posts stores 4 such prompts. A completed prompt for one attached carousel also stores a topic written from that carousel. |
| FR-59 | The operator can adjust the style-research criteria from their own knowledge: add a criterion, remove a criterion, or update a criterion’s name or what that criterion asks the prompt to describe. Reordering remains allowed. Until the operator changes them, the default set is the seven criteria in FR-58, each with the default explanation recorded for that name (D-50). A later run uses the operator’s current criteria. The 200-to-300-word rule applies to each criterion in the generated prompt. In approval mode, the run waits for the operator to adjust the criteria before the style prompt is written (FR-63). | D-38, D-45, D-46, D-49, D-50, JTBD-9 | After the operator removes Native editing, adds a new criterion, and updates another criterion’s wording, the next generated prompt uses that revised set. A fresh operator still gets the seven default criteria and their default explanations. In approval mode, prompt writing does not start until the operator approves the current criteria. |
| FR-60 | The studio stores each generated style prompt against the attached post: post identity, the criteria used, the prompt text, the creating operator, and the time. When the attached post is a carousel, the stored record also holds the topic written from that carousel (FR-62). One current stored prompt belongs to one attached post. The operator can regenerate that post’s style prompt. Regeneration writes a new prompt from that kept post and replaces the previous prompt. The operator can also start a new run and attach more downloaded posts under FR-54. In approval mode, the run waits for the operator to adjust and approve the style prompt before the next stage (FR-63). A brief applies a stored post style prompt only when the operator selects it (Q-22, FR-04). Both operators can view a stored post style. The other operator cannot edit it. | D-16, D-43, D-45, D-48, D-49, FR-04, FR-16, Q-22 | After a run, the operator opens a stored prompt and reads the post it belongs to and the criterion sections. A carousel prompt also shows the topic written from that carousel. A default brief does not apply that prompt. After the operator selects it, that brief uses it. The other operator can view it and cannot save over it. |
| FR-61 | Posts kept for style research are inputs kept with that post’s current style prompt. They stay until the operator regenerates that post’s style prompt (Q-24). The stored style prompt is text. The studio does not save those clips, carousel slides, logos, packs, or faces as a product, character, style, pattern, or lesson asset. A post link may be stored with the prompt as text and is never fetched. The accepted piece still does not keep another brand’s frames (NG6). | NG6, NFR-06, D-43, D-45, Q-24 | A stored post style prompt contains the criterion text and the post identity. The kept post remains readable until regenerate. After regenerate, that post’s previous prompt is gone and the new prompt is stored. The style record has no action that saves the source clips or slides as a style reference image. A stored link does not fetch media. |
| FR-62 | When the studio writes a style prompt from an input carousel, it also writes a topic from that carousel and fills the remake brief topic with that topic (D-48). The fill happens at style-prompt generation. A remake of that carousel uses the filled topic. The operator can change the filled topic before the remake continues **(assumption)**. A clip that is not a carousel does not fill a remake topic under this requirement. A remake whose source carousel has no stored topic from style-prompt generation does not invent a topic; the brief waits for a topic (FR-48). | D-48, FR-48, FR-58, JTBD-8, JTBD-9 | Attach a carousel, generate its style prompt, and open a remake of that carousel. The remake brief topic is already filled. Changing that topic and continuing uses the changed topic. Generating a style prompt from a clip does not fill a remake topic. |
| FR-63 | The studio has two run modes. **Automatic** runs from the input post to a reviewable deliverable without intermediate approval stops. **Approval** stops at each stage that needs adjustment and operator approval before the next stage starts. Approval is the default. On the desktop MVP those approval stops are: style-research criteria, the generated style prompt, the brief including a remake topic, and the script **(assumption: these are the adjustable stages before review)**. Contact-sheet review and accept remain operator actions in both modes (NG5, FR-09, FR-17). The operator can switch a run from the default approval mode to automatic mode. Required inputs still have to be present: attached post or source media, topic, one product, one character, and one visual style. | D-49, D-08, G4, NG5, FR-08, JTBD-1, JTBD-8, JTBD-9 | A fresh run starts in approval mode and waits after the script before slides. Switching that run to automatic mode continues from the input to a contact sheet with no intermediate approval stop. Neither mode accepts the piece without the operator. A run missing product or character does not continue. |

#### Default style-research criteria (D-50)

The seven default names stay as the operator first named them (D-38). Until the operator changes a criterion (FR-59), the style prompt uses that name as the section heading and writes 200 to 300 words against the explanation below. The explanations are the product reading of those names **(assumption)**; D-38 named the criteria and did not define them. A clip and a carousel both use the same seven defaults. Where a point applies only to motion or only to still slides, the generated section covers what that attached post actually shows.

| Default name | What this criterion asks the style prompt to describe |
| --- | --- |
| Camera & POV | How the post is shot and whose viewpoint the viewer occupies. Cover framing and crop, camera height and distance, whether the camera is locked off or moving, and whether the shot is first-person, over-the-shoulder, third-person, or product-only. On a carousel, describe this per slide and across the set. On a clip, describe it shot by shot. The SOP already treats camera angle as an input the operator prepares (“Góc quay”). |
| Human & behavior | Who appears on screen and how they act. Cover presence or absence of a person, face, hair, wardrobe, expression, gaze, gesture, pace of movement, and the everyday actions they perform. Note whether the performance reads as casual, instructional, or staged. A product-only post still records that no person appears. |
| Scene & physics | The setting and the physical world of the post. Cover location, props, light in the space, and how objects and bodies behave: contact, weight, placement, pour, fall, hold, and whether the scene stays physically believable or is stylized. The SOP already treats setting as an input the operator prepares (“Bối cảnh”). |
| Capture style | The captured look of the image or footage. Cover phone versus studio versus cinema capture, sharpness, grain, color, lighting quality, depth of field, and whether the image reads as casual social footage or polished brand production. |
| Product interaction | The product moment in the post. Cover when and how the product appears, how a person holds, opens, applies, pours, or shows it, how much of the pack or SKU is visible, and what the interaction is meant to demonstrate. A creative pattern in this studio already records a product moment (FR-13, FR-18). The SOP carousel check already asks whether each slide shows the right product. On a generated carousel, the featured product appears on the slides the story assigns it to (D-51). |
| Variation & continuity | What stays the same and what changes across the post. Cover character, product, setting, color, and story beat from slide to slide or shot to shot. On a per-post prompt this is that post’s own continuity **(assumption from D-43)**. The SOP already asks for consistent character and visual style across slides. |
| Native editing | The edit that makes the post feel native to the social feed. Cover cut rhythm, slide order, on-screen text, captions, stickers, transitions, speed, and whether the finish reads as in-app social editing or as a polished post-production cut. On a carousel, cover swipe order and on-slide text. On a clip, cover cuts, pacing, and captions. |

## 6. Non-functional requirements

| ID     | Requirement | Trace | Test |
| ------ | --- | --- | --- |
| NFR-01 | Briefs, scripts, correction notes, and prompts can be written in Vietnamese. A topic may be the SOP’s hair-care subject or any other subject the operator writes (NG11). A remake topic filled from an input carousel is written in the same language as the brief (FR-62). | SOP language, D-13, D-48, D-52 | A Vietnamese brief for a packaged product that is not hair-care completes FR-07. A brief using the SOP’s sample hair topic and Vietnamese beat line also completes FR-07 or FR-20. A remake whose topic was filled from a Vietnamese carousel shows that topic in Vietnamese. |
| NFR-02 | Generation wait for one job does not block another job from being briefed or from generating. Eight jobs can generate at the same time (D-22). Wait time is the ordinary platform latency in C8, measured after release, with no faster target in this document. | FR-11, D-22 | Same test as FR-11. A latency number is not an initial-release gate. |
| NFR-03 | For every accepted piece, the product and character recorded on the file are the snapshot from the brief. On a carousel, that pair appears on the slides the story assigns them to, and those appearances match the snapshot (D-51). | Brand-asset drift risk, M8, D-51 | Sample of accepted pieces: zero mismatches. Sampled carousel slides that show the product or character match the snapshot. |
| NFR-04 | Carousel script and prompt behavior follows the SOP carousel template. Video prompt behavior follows the 14-layer file. A change to those instructions is a product change, recorded here, before it ships. | NG10 | A spot check of prompts against the SOP template (carousel) or DEP-02 (video) shows the same duties: story, per-slide or per-scene detail, brand locks held, extra video detail reported. |
| NFR-06 | Image inputs to generation are the product, character, and visual style applied on the brief (the submitting operator’s own by default, or the other operator’s when that brief selects them) and, for video, the job’s setting and camera references. A remake job may also receive the operator-supplied source media for that job (FR-51). A style-research run may hold operator-attached posts with each attached post’s current style prompt until the operator regenerates that post’s style prompt (FR-57, FR-61, Q-24). Pattern context is FR-19. Lesson context is FR-44. Catalog, pattern, lesson, and stored style records hold a note and, where specified, a source link. They do not hold another brand’s frames. | NG6, NG12, FR-13, FR-18, FR-19, FR-43, FR-44, FR-45, FR-27, FR-51, FR-61 | Product, character, style, pattern, and lesson features accept pack, face, style, notes, and links. They have no store-frames path. A remake brief can attach source files to that job. A style-research run can use attached posts as run input and still stores a text prompt. A default brief does not send the other operator’s brand locks, patterns, or lessons. FR-27 covers the video pre-check. |
| NFR-09 | A product, character, style, or lesson edit that does not show who saved it, when, and which field, to both operators, is a failed edit. Only the creator can save that edit in the initial release. A lesson removal by its creator is recorded the same way (FR-43). | FR-16, D-16, D-47 | Each save has an operator and a time visible to both operators. The other operator can view the record and cannot save over it. A removed lesson is absent from the creator’s later default brief. |

NFR-05 is the [hosted enhancement](hosted-enhancement.md). NFR-07 and NFR-08 are [Next](next-phase.md). NFR-04’s video half is Next; the carousel half is MVP. NFR-09’s visibility to both operators is accepted with the hosted enhancement; the MVP records the creator’s save on this computer.

## 7. Scope

### MVP

The desktop MVP is the carousel path for each operator working their own production jobs on their own computer. Current behavior is the requirement IDs below.

- Catalog and styles: FR-02, FR-03, FR-04, FR-16, FR-45, D-23, D-52. Catalog products are packaged goods.
- Own queue and local finished assets: FR-01, FR-12, FR-15, D-18, D-32.
- Eight concurrent carousel jobs: FR-11, D-22.
- Carousel brief through filed piece: FR-05 through FR-14, FR-17. Run mode: FR-08, FR-63.
- Patterns and lessons: FR-18, FR-19, FR-43, FR-44.
- Studio API keys: FR-46, M16, D-29.
- Optional pattern note and source link: FR-13.
- Carousel remake: JTBD-8, FR-48, FR-49, FR-51–FR-53, FR-62, AC-25, AC-31, D-36, D-53, D-54.
- Visual-style research: JTBD-9, FR-54, FR-57–FR-61, AC-28, AC-29, D-43, D-45, D-55, Q-21, Q-22.

D-28 makes this local Electron app the first build. Credentials, brand catalog, jobs, and accepted files stay on that computer when a new release replaces the app. The release publishes the source of that version. This first build is designed in [`mvp-local.md`](../03-solution-design/mvp-local.md).

The shared finished-asset store and the shared learning store — viewing or selecting the other operator’s records — are the [hosted enhancement](hosted-enhancement.md), together with Google sign-in (D-25) and the 30-day hosted retention date (D-26). Video, video remake, the quality check, and cost visibility are [Next](next-phase.md). The weekly content slate, publish, the shared queue, and optional server-managed key provisioning are [Later](later-phase.md).

### Excluded

The non-goals in section 3. Also excluded from every release defined here:

- A per-piece research browser for Douyin, TikTok, or RedNote.
- Fetching remake source media from a pasted URL or from those networks (NG7, FR-51).
- Fetching style-research posts from a URL (D-45, NG7).
- Starting style research without attached downloaded posts (FR-54, FR-57).
- A catalog product that is not a packaged good (NG14, D-52).
- A remake rights-confirmation step (D-53).
- A maximum post count on one style-research run (D-55).
- A separate product for the channel owner.
- A rejection-rate target.
- A new prompt dialect that replaces the SOP templates.
- Choosing a new generation vendor as part of this definition. Section 8 records the current production path as a constraint. Replacing it is a later product decision, taken if operators reject the output of that path.

## 8. Constraints, dependencies, and risks

### Constraints

| ID  | Constraint | Source |
| --- | --- | --- |
| C1  | Headcount is 2: Trân and Trúc. | Discovery goal |
| C2  | A finished production piece is one carousel or one video. | Answer 1 |
| C3  | Mix used for planning is 80% carousel and 20% video **(assumption)**. | Answer 2 |
| C4  | Catalog planning size is about 30 products and 30 characters **(assumption)**. Those products are packaged goods (D-52) and are not restricted to hair-care (D-13). Product type is a value the operator writes (D-23). Any pair the operator names is allowed until an allow-list exists (D-06). | Answer 3, direction C, D-13, D-23, D-52 |
| C5  | The carousel production path carries the SOP’s division of work: a language-model step for script and slide prompts, an image step that receives those prompts and the brand-lock images. The SOP names Claude and ChatGPT for those steps. Automated runs use the studio keys in FR-46 (D-29). | SOP carousel summary, NG10, D-29 |
| C7  | Current recorded spend, as written in the SOP, is the comparison baseline for later generation spend. This document sets no spending cap. ChatGPT Trân 527,500 VND and Trúc 522,500 VND; Claude 22.22 USD on one shared plan; Higgsfield Trúc 49 USD and Trân 29 USD; CapCut Pro 222,000 VND. Labor stays at two people. Generation spend is expected to rise with M2 and M3. Automated carousel runs use pay-as-you-go official developer APIs under D-29, rather than these flat-rate consumer chat subscriptions. | SOP cost table, D-29 |
| C8  | Image wait in the SOP is about 5–10 minutes per asset including the fix. Video wait is about 3–5 minutes for a first-pass clip ≤10 seconds, longer on a regen, and about 10–20 minutes for a clip ≥15 seconds or with many inputs. These ranges are the generation latency the product expects. They are measured after release. The product does not set a faster target (D-22). | SOP timing notes, D-22 |
| C9  | Operators work in Vietnamese. | SOP |
| C10 | The publish destination is TikTok only for now (D-19). Posting is manual until FR-40. | Answer 5, D-19 |
| C11 | Brief working context follows FR-05, FR-19, FR-44, and FR-45. Lesson management follows FR-43. | D-16, D-23, D-37, D-47, NG12 |
| C12 | Anthropic and OpenAI usage follows FR-46. Keys are never bundled in the installer or published source code. | D-29 (supersedes D-17, D-24), NG13 |
| C13 | The first build is one Electron app for Windows or macOS. Credentials stay on the operator’s computer and survive a release update. A shared finished-asset store and a shared learning store are the next enhancement (D-28). | User decision, 2026-12-15. Revised the same day from Docker to Electron. |
| C14 | A remake starts from source media the operator attaches, including media from another social channel (FR-51, D-54). The remake brief records no rights confirmation (D-53). Video replacement onto that source uses the SOP’s Genjutsu path (C6, FR-24, FR-50). Style research is the separate path in FR-54 and FR-57. | D-35, D-45, D-53, D-54, NG7, SOP video step 4 |
| C15 | Style research follows FR-54, FR-57–FR-61. Default criteria and explanations follow FR-58 and D-50. Criteria adjustment follows FR-59. One run has no maximum post count (D-55). | D-43, D-45, D-46, D-50, D-55 |
| C16 | A remake brief has a topic (FR-48). Topic fill from an input carousel follows FR-62. | D-48 |
| C17 | Run mode follows FR-63. Accept still requires the operator (NG5). | D-49, NG5 |

C6 is the video production path and is recorded with [Next](next-phase.md).

### Dependencies

| ID     | Dependency | Blocks |
| ------ | --- | --- |
| DEP-03 | Finished-asset grouping. Resolved by D-18: group by the creating operator. | None. Metadata requirements in FR-12 still stand. |
| DEP-04 | Which product–character pairs the channel actually uses. | An allow-list. Until then D-06 stands. |
| DEP-05 | Networks besides TikTok. Resolved by D-19: TikTok only for now. | None. FR-40 posts to TikTok. |
| DEP-06 | *(Resolved by D-45, 2026-12-29.)* Style research needs no network listing or post fetch. The operator attaches downloaded posts. | None. FR-54, FR-57, and AC-28 use the attach path. VAL-17 still records the prompt-write and store result. |

DEP-01 and DEP-02 block Next commitments and video acceptance; they are recorded in [`next-phase.md`](next-phase.md).

### Risks

| ID  | Risk | What this definition does about it |
| --- | --- | --- |
| R1  | Review bounce-back. If many pieces need a prompt conversation, attention returns toward a long review and G3 is gone. | FR-14 and FR-32 track reasons and the weekly rate. NG3 forbids inventing a quota. |
| R2  | Credits and image volume. Labor stays at two people while generation spend grows with volume. | FR-31 makes cost per piece visible before video scale. M13 and M14 are watched. This document sets no spending cap. Shared studio keys and attribution follow FR-46 and M16. |
| R3  | Brand-asset drift. A wrong pack at batch size is a silent brand error. | FR-06, FR-16, NFR-03, D-51. |
| R4  | Same-looking channel. Consistent pack and face can still mean one repeated story. | G6 and FR-30, both Later, are where each operator’s content slate varies pattern, product, and character. Until then the initial release can store a pattern note (FR-13), an approved creative pattern (FR-18), and a lesson (FR-43). Default generation uses the submitting operator’s own records (D-16). |
| R5  | Reference rights. Logos, other brands’ packs, and copied frames burn a Higgsfield run and create copyright exposure. Remake and style research raise that exposure because the job input is another channel’s media. | NG6, NFR-06, FR-27, FR-51, FR-52, FR-61. The operator remains responsible for the right to use remake source media. The remake brief records no confirmation of that right (D-53). |
| R6  | Prompt simplification sends operators back to side chats. | NG10, NFR-04, DEP-02. |
| R7  | The 100-piece baseline is wrong, and the targets move. The generalist assumption no longer decides the initial-release queue. | D-14 fixes the initial release as two queues. D-16 fixes what those queues apply and load. Q-01 can still change M1–M3 and M5. Initial-release gates are M7–M11, M15, M16, M18, and AC-06 plus AC-11–AC-14, AC-27, and AC-30. |
| R8  | The initial release is used as if it were the 1,700-piece system. It has no quality check and no scene factory, so review time will stay too long for G3. | G3 and NFR-07 are explicitly inactive for the initial release. |
| R9  | A generation provider may refuse remake source media as a copyrighted input, the same failure the SOP records for Higgsfield. | FR-27, FR-51, C14, D-54. The product allows the operator to provide that media. Provider acceptance is still unproven until VAL-16 records it. |
| R10 | The operator may attach no posts, attach a URL with no files, or attach a file the prompt step cannot read. | FR-54, FR-57, D-45. VAL-17. |

## 9. Acceptance criteria

### MVP acceptance

The desktop MVP requires the local portions of AC-01–AC-14, plus AC-25 (D-36), AC-27 (D-37), AC-28 (D-43, D-45, Q-21), AC-29 (D-46), AC-30 (D-47), AC-31 (D-48), and AC-32 (D-49). Volume targets M1–M3 are not in this list.

Each criterion is a sign-off check. Current behavior is the cited requirement.

**Desktop sign-off (D-28, [D-30](#desktop-mvp-review)).** Run AC-01–AC-14, AC-25, AC-27, AC-28, AC-29, AC-30, AC-31, and AC-32 on isolated profiles. For AC-02, AC-04, AC-05, AC-11, AC-12 and AC-14, test local snapshots, filing, isolation, own-record defaults and editing as applicable. Defer only the checks that require a shared store or viewing, selecting or attempting to edit another operator’s records. Those checks must pass in the [hosted enhancement](hosted-enhancement.md).

| ID    | Criterion | Covers |
| ----- | --- | --- |
| AC-01 | On an isolated profile, complete a first carousel brief with no saved style, then a second brief that reuses the saved style. Run the first brief in the default mode and the same path in automatic mode. Confirm FR-04, FR-05, FR-07, FR-08, and M7. | FR-04, FR-05, FR-07, FR-08, FR-63, M7, D-31, D-49 |
| AC-02 | Edit a catalog record while a job is in flight. Confirm the in-flight job still uses the snapshot, and confirm FR-06 placement on the contact sheet. The operator reviews Vietnamese text before accepting (D-34). Enhancement checks for viewing and editing another operator’s product stay deferred. | FR-06, FR-16, FR-45, NFR-03, D-34, D-51 |
| AC-03 | On a generated carousel, accept, regenerate a named slide, and drop. Confirm FR-09, FR-10, and FR-14. | FR-09, FR-10, FR-14 |
| AC-04 | On first desktop launch, confirm the finished-asset folder writability check (D-32). After accept, confirm FR-12 filing and metadata on the creator’s group. Enhancement checks for a selected product from another operator stay deferred. | FR-12, M10, D-16, D-18, D-32 |
| AC-05 | Confirm the non-creating operator cannot perform AC-03 or AC-04. Enhancement checks for viewing another operator’s records, and for those records staying off that operator’s default brief, stay deferred. | FR-01, FR-18, FR-19, FR-43, FR-45, M9, M15 |
| AC-06 | Start eight carousel jobs from one operator. Confirm FR-11 in automatic mode and in the default approval mode. | FR-11, FR-63, NFR-02, D-22, D-49 |
| AC-07 | Force a generation failure and confirm FR-15. | FR-15 |
| AC-08 | Confirm the release has no publish control and no path that accepts a piece without the creating operator. | FR-17, NG4, NG5 |
| AC-09 | Brief with a pattern note and source link, then accept. Confirm FR-13. Confirm catalog, pattern, and lesson records have no source-frame store. Confirm a remake job may hold attached source slides as that job’s input (FR-51). | FR-13, FR-51, NFR-06 |
| AC-25 | Attach a three-slide source carousel from another channel, complete a remake, and accept. Confirm FR-48, FR-49, FR-51, FR-52, and FR-53. Confirm the remake brief has no rights-confirmation step (D-53). If a style prompt was written from that carousel, confirm the remake topic is already filled (AC-31). | FR-48, FR-49, FR-51, FR-52, FR-53, FR-62, G7, D-48, D-53, D-54 |
| AC-10 | Complete AC-01 with a Vietnamese brief for a packaged product that is not hair-care, and again with the SOP’s hair-topic wording. | NFR-01, FR-02, D-13, D-52 |
| AC-11 | With pattern A created by Trân and pattern B created by Trúc, confirm FR-19 on Trân’s default brief, on one brief that selects B, and on Trân’s next default brief. Enhancement: this check needs the shared pattern store. | FR-18, FR-19, M15 |
| AC-12 | Confirm FR-45 and FR-44 for Trúc viewing Trân’s product, style, and lesson, using own-record defaults, selecting those records on one brief, and being unable to edit or remove them. Enhancement: this check needs the shared catalog and lesson store. | FR-43, FR-44, FR-45, M15, NG12, D-47 |
| AC-27 | Save a prompt-step lesson and an output-step lesson, both recording a practice done correctly. Confirm FR-44 on a default brief and on the two generation calls. | FR-43, FR-44, FR-07, M18, D-37 |
| AC-30 | Add a lesson, update its note, and remove it. Confirm FR-43 and FR-16 on later default briefs. Enhancement: confirm the other operator can view the lesson and cannot update or remove it. | FR-43, FR-16, FR-44, D-47 |
| AC-13 | On a fresh install, confirm FR-46: no bundled keys, briefing blocked until both keys are entered, every call uses those keys and records `ownerId` and key fingerprint, and the job completes with zero prompt pastes. | FR-46, M7, M16, NG13, D-29 |
| AC-14 | Store two styles, create a third, and select the new style on a brief. Save a packaged product whose type is an operator-written phrase, with pack shot, label, and size. Confirm FR-02 and FR-04. Enhancement: confirm the other operator can view the new style and cannot edit it. | FR-02, FR-04, D-23, D-52 |
| AC-28 | Attach downloaded clips or carousels, including a run with three posts, a run with four posts, a run with no post, and a URL with no files. Confirm FR-54, FR-57–FR-61, FR-04, and FR-05. Confirm default criteria and explanations unless the operator changed them (D-50). Confirm the four-post run is not rejected for post count (D-55). | FR-54, FR-57–FR-61, FR-04, FR-05, G8, M19, D-43, D-45, D-50, D-55, Q-21, Q-22, Q-24 |
| AC-29 | Add a style-research criterion, remove one default criterion, and update another criterion’s wording. Confirm FR-59 on the next generated prompt, and confirm a fresh operator still receives the FR-58 defaults and D-50 explanations. | FR-58, FR-59, G8, M19, D-46, D-50 |
| AC-31 | Write a style prompt from an input carousel, then open a remake of that carousel. Confirm FR-62, including a changed topic and a clip that does not fill a remake topic. | FR-48, FR-58, FR-60, FR-62, D-48 |
| AC-32 | Start a fresh style-research run and a fresh carousel or remake run in the default mode, then switch a run to automatic mode. Confirm the FR-63 approval stops, and confirm neither mode accepts the piece without the operator. | FR-08, FR-09, FR-17, FR-59, FR-60, FR-63, NG5, D-49 |

Week-target, video-remake, and Later acceptance criteria are in [`next-phase.md`](next-phase.md) and [`later-phase.md`](later-phase.md).

## 10. Open questions and decisions

### Decisions

Each decision records the choice, its source, and the IDs it created or changed. Current behavior is the cited requirement.

| ID   | Decision | Consequence |
| ---- | --- | --- |
| D-01 | The initial release is the carousel workflow, each operator’s brand catalog and queue, contact-sheet review, and the shared approved-pattern place. | Revised by D-14, D-16, and D-36. Video, video remake, quality check, content slate, publish, and the shared studio (FR-42) are out of that release. Carousel remake is in the desktop MVP. |
| D-02 | Production is done when the file is in the creating operator’s finished assets. | Publish is FR-40. M5 does not include posting. |
| D-03 | One shared queue, no format seats, while the generalist assumption holds. | Superseded for the initial release by D-14. There is still no carousel seat and no video seat. The shared queue returns as FR-42. |
| D-04 | The first carousel briefs do not require a library pattern or a lesson. Patterns and lessons load by default when available. | FR-05, FR-13, FR-19, FR-44. D-31 revises the original topic, product, and character minimum. D-37 selects lessons on the brief by default. |
| D-05 | Send-backs are tracked and never given a target in this definition. | FR-14, FR-32, NG3. |
| D-06 | Until an allow-list exists, every pair an operator names is allowed, and the workflow uses that pair on that job. | C4, DEP-04. |
| D-07 | A catalog edit applies to briefs submitted after the save. Jobs already briefed keep their snapshot. **(assumption)** | FR-06, FR-16. |
| D-08 | *(Revised by D-49, 2026-12-30.)* Script-before-images was opt-in. The earlier default was generate, then the contact sheet. | From discovery direction B. Current default is FR-08 and FR-63. |
| D-09 | M1–M3 and M5 are planning targets. Desktop MVP acceptance is the list in section 9. | NFR-08. The time log can change the targets without rewriting the carousel requirements. |
| D-10 | This definition does not select a new model vendor or a new prompt structure. The SOP’s carousel template, 14-layer file, Seedance 2.5 path, and Genjutsu path are the production constraints. | C5, C6, NG10. Replacing the path is a new decision. |
| D-11 | The operator marks each video beat as original action or as a swap onto an existing clip. **(assumption)** | FR-24. |
| D-12 | Catalog saves record the operator and the time. **(assumption)** | FR-16, NFR-09. |
| D-13 | The studio is not a hair-care product. The SOP and the discovery volumes, keywords, and failure notes are the observed hair-care workflow. A catalog product may be hair-care or another type. Week targets stay studio-wide and do not multiply per type. | User decision, 2026-12-14. Contradicts reading discovery as a hair-only product boundary. Discovery keeps the hair-care evidence and points here. FR-02, NG11, NFR-01, AC-10. |
| D-14 | In the initial release each operator works their own queue, brand catalog, visual style, and finished assets. The shared place is approved creative patterns. | User decision, 2026-12-14. Supersedes D-03 and the shared-queue reading of discovery answer 6 and direction F for this release. Those return as FR-42. D-16 revises visibility and default context. The queue and finished-asset boundary in this decision stands. FR-01, FR-18, FR-19. |
| D-15 | The weekly content slate (JTBD-6, FR-29, FR-30, G6, AC-22) is Later. It is not required before the week-volume commitment. | User decision, 2026-12-14. Discovery build order item 5 placed the slate before publish. Patterns and lessons in the initial release stay FR-18, FR-19, FR-43, and FR-44. |
| D-16 | A brief applies and loads the submitting operator’s own products, characters, visual style, created creative patterns, and lessons. The other operator’s records of those kinds are visible, and this brief can select them. Selection does not change creator, grant edit rights, or add the record to the selector’s default set. Jobs and finished assets stay with the creating operator (D-14). | User decision, 2026-12-14. Revises the visibility and default-context parts of D-14. Current behavior: FR-02, FR-03, FR-04, FR-18, FR-19, FR-43, FR-44, FR-45, M15, NG12, AC-11, AC-12. |
| D-17 | *(Superseded by D-29 on 2026-12-15.)* Each operator spends Claude and ChatGPT tokens on their own accounts. There is no shared Claude or ChatGPT pool. | User decision, 2026-12-14. Kept here for decision history. |
| D-18 | The finished-asset folder is grouped by operator. Each accepted piece is filed in the group of the operator who created it. | User answer to Q-03, 2026-12-14. FR-12, AC-04. DEP-03 is resolved. |
| D-19 | The only publish destination for now is TikTok. No other network is in scope. | User answer to Q-04, 2026-12-14. Narrows discovery answer 5. FR-40, C10, JTBD-7. DEP-05 is resolved. |
| D-20 | Both operators run carousel and video. The first phase builds carousel only. There is no carousel seat and no video seat. When the shared studio arrives, it is one pool, not two format seats. | User answer to Q-06, 2026-12-14. NG1, FR-42. Video stays Next. |
| D-21 | A carousel is a typical TikTok carousel, shaped to stay friendly to TikTok’s algorithm. This document does not set a slide count and does not encode a TikTok ranking rule. The ~8 slide figure in discovery remains a timing sketch. | User answer to Q-07, 2026-12-14. FR-07. |
| D-22 | Generation latency is the ordinary latency of the platforms the operators already use (C8). It is measured after release. The product does not set a faster target. The workflow must run 8 jobs in generation at the same time. | User answer to Q-08, 2026-12-14. FR-11, NFR-02, AC-06. |
| D-23 | Operators customize visual styles and product types freely. An operator can select one of their stored styles or create a new style. A brief still applies one style. Product type is a value the operator writes, not a fixed list. | User answer to Q-09, 2026-12-14. FR-02, FR-04, FR-45, AC-14. D-52 answers Q-11: this release supports packaged goods only. |
| D-24 | *(Superseded by D-29 on 2026-12-15.)* There is no centralized Claude or ChatGPT account now. Separate accounts stay so the product creates trust and customization for each operator. | User answer to Q-12, 2026-12-14. Kept here for decision history. |
| D-25 | Any Google account can sign in and use the app as an operator. The first sign-in creates that operator. Each account keeps its own queue and finished assets (D-14, FR-01). Catalog visibility in D-16 applies to every other signed-in operator. | User decision, 2026-12-15. Revises the two-account rule that NFR-05 stated and the add-operators clause of NG1. G1 stays the channel’s staffing intent. Arrives with the hosted enhancement (D-28). |
| D-26 | An in-app job, including its script, prompts, and slide drafts, stays readable to its creator for 30 days after it is Accepted or Dropped. The app shows that removal date on the queue, the job, the finished-asset list, and in settings. The filed output from FR-12 stays in that operator’s finished-asset group. | User decision, 2026-12-15. Revises the unqualified “stay readable” line on job states. The finished-asset group remains the durable copy (D-02, D-18). Hosted retention date arrives with the enhancement (D-28). |
| D-27 | *(Revised by D-49, 2026-12-30.)* Generation has two operator-visible phases: **Generating script** and **Generating slides**. | User decision, 2026-12-15. Replaces the single Generating state. Current default wait is FR-08. |
| D-28 | The first build is a separate desktop app, not the hosted studio. The operator installs one Electron app for Windows or macOS. Node runs inside that app. A new release updates the app. Credentials, brand catalog, jobs, and accepted files stay on that computer across the update. Each release publishes the source of that version. There is no hosted infrastructure to deploy or keep up. The build covers the carousel path, including carousel remake and visual-style research, for the operator’s own catalog, queue, creative patterns, lessons, and a local finished-asset folder. Shared stores, Google sign-in (D-25), and the 30-day hosted retention date (D-26) arrive with the next enhancement. Until then, accepted files stay on that computer until the operator deletes them. | User decision, 2026-12-15. Revised the same day from a Docker checkout to one Electron installer per system. Sequences the initial release. Does not remove FR-12, D-16, D-18, D-25, or D-26. C13. Q-21 adds style research to this first build. |
| D-29 | The studio uses one single Anthropic API key and one single OpenAI API key (pay-as-you-go official developer APIs, separate from the consumer ChatGPT and Claude subscriptions in C7). Each operator must manually enter both API keys during setup. Keys are never hardcoded or bundled. Every API call records the submitting operator (`ownerId`) and key fingerprint. | User answer to Q-13 / OD-01, 2026-12-15. Supersedes D-17 and D-24. Resolves Q-13. Current behavior: FR-46, AC-13, C5, C7, C12, NG13, M16. Narrows FR-47 to optional server-managed key provisioning in a later hosted phase. |
| D-35 | The studio can remake a carousel or video found on another social channel from source media the operator already saved. The brief’s product and character replace the source pair. A remake does not search or fetch from Douyin, TikTok, or RedNote. Source media is a job input, not a catalog or pattern asset. **Assumptions:** carousel remake follows the source slide count and order; the operator is responsible for the right to use the source. D-53 records that the remake brief has no rights-confirmation step. D-54 records that the operator can provide that source media. | User request, 2026-12-27. Revises NG6 and NG7. Adds G7, JTBD-8, FR-48–FR-53, C14, R9, M17, AC-25, AC-26. D-36 moves carousel remake into the desktop MVP. D-45 is the separate style-research stage. |
| D-36 | The desktop MVP includes carousel remake. Video remake stays Next with the video path (D-20). AC-25 is an MVP acceptance gate. D-54 answers the product half of Q-20. Provider acceptance remains OD-29 / VAL-16 in `mvp-local.md`. | User request, 2026-12-27. Revises the Next placement in the first D-35 wording. |
| D-37 | Lessons learned are selected on a brief by default. Each lesson names one generation step. A lesson can record what was done correctly for that step. Saving a lesson stays an explicit operator action. | User request, 2026-12-27. Current behavior: FR-05, FR-07, FR-43, FR-44, M18, AC-27. D-04 still allows an empty lesson set. D-16 still decides whose lessons load. D-47 adds lesson update and removal. |
| D-38 | *(Superseded for the current path by D-45, 2026-12-29.)* The studio adds a style-research stage. Default criteria are the seven names now in FR-58. Each criterion is 200 to 300 words. First wording listed channels and fetched posts. | User request, 2026-12-29. Adds G8, JTBD-9, FR-54–FR-61, C15, DEP-06, R10, M19, and AC-28. Kept here for decision history. Q-21, Q-22, and Q-24 still apply. |
| D-39 | *(Superseded by D-45, 2026-12-29.)* Viral ranking of a channel’s clips and carousels (Q-23). History only. | User request, 2026-12-29. Kept here for decision history. |
| D-40 | *(Superseded by D-45, 2026-12-29.)* Style research first started with Douyin only. Publish destination stays TikTok (D-19). History only. | User request, 2026-12-29. Kept here for decision history. |
| D-41 | *(Superseded by D-45, 2026-12-29.)* Per-channel 3-post keep from the previous 6 months. History only. | User request, 2026-12-29. Kept here for decision history. |
| D-42 | *(Revised by D-45, 2026-12-29.)* Style research uses operator-attached posts. The studio fetches no post from a network API and fetches no pasted URL. | User request, 2026-12-29. Resolves DEP-06 and OD-30. Current path is D-45. |
| D-43 | Style research writes and stores one style prompt per attached post. The studio does not blend those posts. Regenerating a post’s style prompt rewrites that post’s prompt from the kept files. **Assumption:** Variation & continuity on a per-post prompt describes that post’s own continuity. | User request, 2026-12-29. Current behavior: FR-04, FR-05, FR-58, FR-60, FR-61, AC-28, Q-22, Q-24. |
| D-44 | *(Revised by D-45, 2026-12-29.)* Style research gathers posts manually. Channel naming, channel approval, ranking, the 3-post keep, and the 6-month window leave the stage. | User request, 2026-12-29. Kept here for decision history. Current path is D-45. |
| D-45 | Style research starts from downloaded posts the operator attaches. A pasted URL does not attach a post. The studio fetches no post. Attaching a post is the operator’s choice of what to learn from (NG5). D-55 answers Q-25: this stage has no maximum post count. | User request, 2026-12-29. Current behavior: FR-54, FR-57–FR-61, AC-28. D-46 revises the criteria-change rule. D-50 records the default explanations. |
| D-46 | The operator can adjust style-research criteria from their own knowledge: add, remove, and update. | User request, 2026-12-30. Current behavior: FR-59, AC-29. |
| D-47 | The operator can manage lessons they created: add, update, and remove. | User request, 2026-12-30. Current behavior: FR-16, FR-43, AC-30. |
| D-48 | When the studio writes a style prompt from an input carousel, it fills the remake brief topic from that carousel. | User request, 2026-12-30. Current behavior: FR-62, AC-31, C16. |
| D-49 | The studio has two run modes. Approval mode is the default. This revises D-08 and D-27. | User request, 2026-12-30. Current behavior: FR-08, FR-63, AC-32, C17. |
| D-50 | The seven default style-research criteria keep the D-38 names. Each default name has a recorded explanation of what that criterion asks the style prompt to describe. **Assumption:** D-38 named the criteria and did not define them; the explanations in Default style-research criteria are the product reading of those names. | User request, 2026-12-30. Current behavior: FR-58, FR-59, AC-28, AC-29. |
| D-51 | A finished carousel keeps the brief’s featured product and character through the finished asset, and places them across the slides wherever the story calls for them. This revises the earlier G2 reading that treated the pair as attached at the end of the job, and the FR-06 test that required the pack and face on every slide. | User request, 2026-12-30. Current behavior: G2, FR-06, M8, NFR-03, AC-02. Remake replacement stays FR-49 and FR-52. |
| D-52 | This software product supports packaged goods only for now. A catalog product is a packaged good. Its appearance lock is the SOP’s pack shot, label, and size. A product that is not a packaged good is out of this release. Product type stays an operator-written value (D-23). Hair-care is still not a catalog limit (D-13). | User answer to Q-11, 2026-12-30. Current behavior: FR-02, C4, NG14, AC-10, AC-14. |
| D-53 | A remake brief does not record an operator confirmation that they may use the source media. The operator remains responsible for that right. | User answer to Q-19, 2026-12-30. Current behavior: FR-48, AC-25, C14, R5. Revises the D-35 assumption that no in-app rights prompt was specified. |
| D-54 | The operator can provide remake source media from another social channel. The studio copies the files the operator attached and does not fetch them (FR-51, NG7). This is the product answer to Q-20. It does not record a provider-acceptance test. R9 remains: a generation provider may still refuse that media. VAL-16 still records whether the chosen models accept the files. | User answer to Q-20, 2026-12-30. Current behavior: JTBD-8, FR-48, FR-51, AC-25. |
| D-55 | One style-research run has no maximum number of posts. The run uses the posts the operator attached. | User answer to Q-25, 2026-12-30. Current behavior: FR-54, FR-57, FR-58, AC-28, C15. |

### Desktop MVP review

User answers, 2026-12-15. These decisions apply to the [desktop MVP](../03-solution-design/mvp-local.md).

- **D-30 (Q-14) — Desktop sign-off.** Yes. Passing the local portions of AC-01–AC-14 on isolated profiles is the Phase 1 acceptance gate. Later decisions add AC-25, AC-27, AC-28, AC-29, AC-30, AC-31, and AC-32. The [MVP checklist](#mvp-acceptance) retains the shared-record checks for the enhancement (D-09, D-28).
- **D-31 (Q-15) — First style.** Create, save and apply the visual style during the first submission, not during setup. Current behavior: FR-04, FR-05, FR-45, D-04.
- **D-32 (Q-16) — Finished-asset folder.** Check writability on initial app launch and surface any failure then, before the operator reaches Accept. A successful startup check does not guarantee a later write. Production still ends with a filed piece (D-02, FR-12, M10). See [OD-20 and OD-21](../03-solution-design/mvp-local.md#open-decisions-that-still-affect-phase-1) for interrupted filing and draft deletion.
- **D-33 (Q-17) — Reference images.** No in-app notice or permission prompt is required before sending the selected reference images to Anthropic and OpenAI for generation. This does not grant rights to third-party assets or decide hosted catalog visibility (NG6, NFR-06, D-25).
- **D-34 (Q-18) — Manual review first.** The operator reviews the contact sheet and decides whether to accept, regenerate marked slides or drop the carousel (FR-09). No automated visual checker is required for Phase 1. Reference inputs and metadata checks remain in place (FR-06, M8); they do not prove visual quality. FR-26–FR-28 remain Next.

### Open questions

| ID   | Question | Why it matters | Owner and next action | Blocks |
| ---- | --- | --- | --- | --- |
| Q-11 | *(Answered 2026-12-30.)* What is the appearance lock when the product is not a packaged good? | Resolved by D-52: this software product supports packaged goods only for now. The lock is the SOP’s pack shot, label, and size. | Product owner. | Closed. FR-02, NG14, AC-10, AC-14. |
| Q-19 | *(Answered 2026-12-30.)* Must a remake brief record an operator confirmation that they may use the source media? | Resolved by D-53: no. The remake brief records no rights confirmation. The operator remains responsible for that right. | Product owner. | Closed. FR-48, AC-25. |
| Q-20 | *(Answered 2026-12-30 as a product input rule.)* Can the chosen generation path accept operator-supplied source media from another channel, or does the provider refuse it as copyrighted input? | Resolved by D-54: yes, the operator can provide source media from another channel. This answer does not record a provider-acceptance test. R9 remains. VAL-16 still records whether the chosen models accept the files. | Product owner for the product input. Engineering, VAL-16, for provider acceptance. | Closed as a product question. VAL-16 still records provider acceptance before remake generation merges. |
| Q-21 | *(Answered 2026-12-29.)* Is style research in the desktop MVP, Next, or Later? | Resolved: the research feature is included in the MVP. | Product owner. | Closed. AC-28 is an MVP gate. |
| Q-22 | *(Answered 2026-12-29; revised by D-43 the same day.)* Does a stored style prompt become the one visual style a brief applies, or a separate input beside the existing style record? | Resolved: a stored post style prompt becomes the brief’s visual style, and the operator must select it. A default brief does not apply it. | Product owner. | Closed. FR-04, FR-05, FR-60. |
| Q-23 | *(Answered 2026-12-29; superseded for the current path by D-45 the same day.)* How is “most viral” measured for a channel’s clips and carousels, and over what time window? | Resolved by D-39, then superseded by D-45: the current stage does not rank posts. Each attached downloaded post is kept. | Product owner. | Closed for the current path. D-39 and D-41 remain history. |
| Q-24 | *(Answered 2026-12-29; revised by D-43 and D-45 the same day.)* How long are kept style-research posts kept after the style prompt is stored? | Resolved: the kept attached post stays until the operator regenerates that post’s style prompt. | Product owner. | Closed. FR-61. |
| Q-25 | *(Answered 2026-12-30.)* Is there a maximum number of posts on one style-research run? | Resolved by D-55: no. One run uses the posts the operator attached, with no maximum. | Product owner. | Closed. FR-54, FR-57, FR-58, AC-28. |

Q-01, Q-02, Q-05, and Q-10 are recorded with [Next](next-phase.md).

### Stage exit

**Stage 02 exit met for the desktop MVP.** D-29 resolved Q-13 and [D-30–D-34](#desktop-mvp-review) resolved Q-14–Q-18. D-52–D-55 resolved Q-11, Q-19, Q-20, and Q-25. No MVP product question in this file remains open.

Carousel remake (D-36), lesson context (D-37), visual-style research (D-43, D-45, Q-21), operator adjustment (D-46–D-49), default criterion explanations (D-50), brand placement (D-51), packaged-good catalog (D-52), remake source rules (D-53, D-54), and uncapped style-research runs (D-55) are in the desktop MVP. Current behavior is sections 5 and 6. Sign-off is section 9.

**Phase split, 2026-12-30.** This file is the desktop MVP definition. Hosted enhancement, Next, and Later requirements live in sibling documents. The MVP design of record is [`mvp-local.md`](../03-solution-design/mvp-local.md). [`solution-design.md`](../03-solution-design/solution-design.md) stays the hosted enhancement design and remains stale versus remake, lessons, style research, and operator adjustment.

**Wording cleanup, 2026-12-30.** Duplicate restatements were removed. IDs, scope, metrics, and recorded decisions are unchanged.

Next: Engineering owns the [Phase 1 technical decisions](../03-solution-design/mvp-local.md#open-decisions-that-still-affect-phase-1) and validation work, including VAL-16 before remake generation merges and VAL-17 before style-research prompt write merges. VAL-16 and VAL-17 have not run.

Outside this approval: Trân and Trúc still need to record the time log (Q-01) before committing to weekly targets. Video prompt acceptance and resolution remain open (Q-05, Q-10) in [`next-phase.md`](next-phase.md). Provider acceptance of remake source media remains a validation risk (R9, VAL-16).
