# User stories — Phase 1 Electron desktop MVP

**Wording alignment (2026-12-30):** Language follows the product-definition wording review. Role name **operator** stays. Done stories US-47, US-53, and US-54 keep their historical wording. Not-started and Ready stories that contradicted D-45–D-49 were rewritten for the current path.

**Closed MVP product questions (2026-12-30):** Q-11, Q-19, Q-20, and Q-25 are answered as D-50–D-55. Default style-research criteria use the D-50 explanations. The featured product and character appear on the slides the story assigns them to (D-51). Catalog products are packaged goods; the lock is pack shot, label, and size (D-52). A remake brief records no rights confirmation (D-53). The operator can provide remake source media from another social channel (D-54). One style-research run has no maximum post count (D-55). Ready and Not started stories that implement those paths were updated. No story was redundant after that review. No new story id was required: US-15, US-16, US-17, US-19, US-21, US-22, US-24, US-38, US-39, US-43, US-44, US-46, US-48, US-49, US-51, and US-52 cover the approved MVP scope. US-45 stays Next; its Q-20 gate is closed as D-54.

**Solution-design alignment (2026-12-31):** Not-done stories now follow the 2026-12-31 `mvp-local.md` pass. The original-brief slide-count guard stays 2–20 (SD-45). Style-research dispatch follows the Anthropic API rate limit and sits outside the eight carousel-job cap (SD-46). A failed style-research run can be retried or dropped after confirmation with an optional reason (SD-47). Drop or retry of a research run that is still writing or waiting for approval remains OD-33 and is a gate on US-49. Mapping now also names D-06 pair choice, D-13 catalog breadth, FR-18 patterns, FR-54 queue placement, FR-46 style-research calls, NFR-01 Vietnamese remake topic, and AC-06 in both run modes. Done stories stay unchanged. No new story id was required: US-18, US-27, US-38, US-43, US-44, US-48, and US-49 carry the new design.

**Solution-design alignment (2027-01-01):** Not-done stories now follow the 2027-01-01 `mvp-local.md` pass. Style research keeps hand attach (SD-35) and adds a second route: open TikTok in a studio window, add listed posts, and extract them (D-56–D-58, Flow H, SD-48–SD-51). Clip still frames use Chromium, with no bundled `ffmpeg` (SD-51). Extracted slides are not remake source until Q-27 is answered. No story was deleted: the attach path stays. New stories US-55–US-60 cover the TikTok route. US-55 records the design already written in `mvp-local.md`. US-56 is Blocked: `mvp-local.md` still treats Q-26 as open, the TikTok account is unnamed, and D-60 versus SD-49 still disagree on sign-in lifetime. [`product-definition.md`](../../02-product-definition/product-definition.md) records D-59 as the Q-26 risk answer and D-60 as sign-in only until quit. This index follows `mvp-local.md` until those two files agree. Done stories stay unchanged.

**OD-15 key-entry path (2027-01-02):** SD-55 records that operators share the studio keys by hand, outside the app, and that each operator types or pastes both keys into the first-launch and **Cài đặt** form. US-13 is Done.

Sources: [delivery plan](../delivery-plan.md) (milestones MS-0–MS-10, work items WB-01–WB-08, WB-10–WB-94, and WB-95–WB-100), [mvp-local.md](../../03-solution-design/mvp-local.md), [product-definition.md](../../02-product-definition/product-definition.md) (desktop MVP). Carousel remake stories US-42–US-44 and US-46 are MVP (D-36, SD-30, SD-43). US-45 video remake stays Next. Lessons are selected by default and sent to the matching generation step (D-37, SD-31). The operator can add approved patterns (FR-18) and can add, update, and remove lessons they created (D-47). Style-research stories US-47–US-54 are MVP (D-43, D-45, SD-35, Q-21). US-47 recorded the first SD-32 design. US-53 records the D-42 attach-pack revision as history. US-54 records the D-43 per-post prompt revision. US-51 and US-52 are the MS-0 style-research spike on the downloaded-post path. Approval mode is the default run (D-49). Default criteria use the D-50 explanations (SD-40). A run has no maximum post count (D-55, SD-44). An original script outside 2–20 slides is malformed (SD-45). A style-research run sits outside the eight carousel-job cap (SD-46). A failed research run can be retried or dropped (SD-47). TikTok collection stories US-55–US-60 are the second style-research route (D-56, SD-48–SD-51). US-55 recorded the 2027-01-01 design. US-56 and US-57 are the VAL-18 spike. Hand attach stays.

Status of this index: **Draft** (2027-01-01). Each story is one file in this folder. Stories add no scope. If a story disagrees with the delivery plan or `mvp-local.md`, those documents win until both are updated together. Done stories are not rewritten when later scope is added; alignment uses a new story.

**Assumption:** order numbers are the backlog for one engineer (DP-05 unresolved). MS-5 stays after MS-4. If ED-1 (studio keys) is blocked, start at US-07 once US-02 exists, and rejoin this order at US-04 when keys and fixtures arrive.

## How to use a story

1. Take the lowest order number whose dependencies are `Done` and whose named gates are closed.
2. Open that story file. If **Coding prompt** is `None.`, follow **Coding plan**.
3. If the prompt is a text block, paste it to the implementer with this index. Follow the coding plan. Stop at a named gate instead of inventing an open-decision answer in code.
4. A story is `Done` when its **Done when** checks pass and the delivery plan's [work-item definition of done](../delivery-plan.md#9-definition-of-done) holds.
5. When status changes, update the story file, this table, the status counts, and the graph node (label and class) together.

## Standing constraints

Every coding prompt includes these by reference. They are Phase 1 rules.

- Build the local carousel studio, including carousel remake (D-36, SD-30, SD-43), remake topic fill from a carousel style-prompt write (D-48, SD-38, NFR-01), style research from downloaded posts the operator attaches (D-43, D-45, SD-35, SD-40, SD-44), clip still frames by Chromium (SD-51), operator-managed criteria and lessons (D-46, D-47, FR-18), approval mode as the default run (D-49, SD-39), packaged-good catalog locks including packaged products outside hair-care (D-13, D-52, SD-42), any named product–character pair (D-06), story-assigned brand placement (D-51, SD-41), the original-brief 2–20 slide guard (SD-45), style-research dispatch outside the eight carousel-job cap (SD-46), and failed-run retry or drop (SD-47). TikTok collection (D-56, SD-48–SD-50) is built only in US-56–US-60 after those stories’ gates close. Leave the hosted enhancement, Google sign-in, shared catalog, shared queue, video, video remake, visual checker, TikTok posting, Douyin or RedNote collection, and code signing out. Do not invent an answer for OD-33, OD-34, Q-26, Q-27, or the D-60 versus SD-49 sign-in lifetime.
- The app opens no TCP port. `contextIsolation` stays on, `nodeIntegration` stays off, and the preload exposes only the operations named for that story.
- User-facing copy is Vietnamese, from one UTF-8 resource file. Briefs accept Vietnamese text.
- API keys never enter git or logs. During set or replace, the operator types or pastes the key into the first-launch or **Cài đặt** form; that form is the only time the raw key is in the renderer (SD-55). After submit the form is cleared, and the renderer sees `last4` only. Lock images, image bytes, and TikTok session values never enter git, logs, or the renderer. TikTok’s view has no preload bridge.
- An open decision (OD-xx) named on the story is a gate. Record the answer as an SD entry in `mvp-local.md` before the code that depends on it merges.
- Record a deviation from `mvp-local.md` in `docs/05-implementation/implementation-notes.md` when the story merges. Claim only behavior that tests have shown.
- Automated tests use fake Anthropic and OpenAI responses. Style-research tests use fixture attached posts. Extraction tests use saved fixture pages. Real paid calls happen only in VAL-03, VAL-04, VAL-06, VAL-16, VAL-17, and the acceptance runs. VAL-18 contacts TikTok only after its gates close, and only with the named account.
- New MS-0 spike calls use a low-cost model to save spend: `claude-haiku-5-5` for language, and `gpt-image-2.6-sunburst` at `quality: low` only if an image plumbing check is required. Do not rerun the US-04 `quality: high` VAL-04 batch. US-06 recorded DP-03: keep the SD-21 defaults.
- The MS-0 harness is throwaway. The app build must not import or package `spikes/ms0/` (**proposal** path from the delivery plan).

## Status counts

Counted from the story files on 2027-01-02.

| Status      | Count | Graph class  |
| ----------- | ----- | ------------ |
| Not started | 32    | `notStarted` |
| Ready       | 4     | `ready`      |
| In progress | 0     | `inProgress` |
| Blocked     | 1     | `blocked`    |
| Done        | 23    | `done`       |

## Ordered backlog

| Order | ID                                                                            | Story                                                       | Milestone | Status      | Coding                                                           | Depends on                                                                                                     |
| ----- | ----------------------------------------------------------------------------- | ----------------------------------------------------------- | --------- | ----------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1     | [US-01](US-01-studio-keys-and-spend-limits.md)                                | Studio keys and spend limits                                | MS-0      | Done        | None                                                             | —                                                                                                              |
| 2     | [US-02](US-02-repository-remote-and-harness-folder.md)                        | Repository remote and harness folder                        | MS-0      | Done        | Required                                                         | DP-01 is already resolved: this repository stores the app and the releases                                     |
| 3     | [US-03](US-03-prompt-template-v1-and-model-config.md)                         | Prompt template v1 and model config                         | MS-0      | Done        | Required                                                         | US-02                                                                                                          |
| 4     | [US-05](US-05-fixture-briefs-and-lock-images.md)                              | Fixture briefs and lock images                              | MS-0      | Done        | Required for fixture text only                                   | US-02                                                                                                          |
| 5     | [US-04](US-04-script-and-render-spike.md)                                     | Script and render spike                                     | MS-0      | Done        | Required, throwaway                                              | US-01, US-02, US-03; US-05 before the paid image batch                                                         |
| 6     | [US-51](US-51-style-research-downloaded-post-spike.md)                        | Style-research downloaded-post spike                        | MS-0      | Done        | Required, throwaway                                              | US-01, US-02, US-47, US-53, US-54                                                                              |
| 7     | [US-06](US-06-record-the-spike-and-lock-defaults.md)                          | Record the spike and lock defaults                          | MS-0      | Done        | None                                                             | US-04, US-05, operator review                                                                                  |
| 8     | [US-52](US-52-record-the-style-research-spike.md)                             | Record the style-research spike                             | MS-0      | Done        | None                                                             | US-51                                                                                                          |
| 9     | [US-07](US-07-electron-shell-with-a-frozen-identity.md)                       | Electron shell with a frozen identity                       | MS-1      | Done        | Required                                                         | US-02                                                                                                          |
| 10    | [US-08](US-08-sqlite-in-the-user-data-folder.md)                              | SQLite in the user-data folder                              | MS-1      | Done        | Required                                                         | US-07                                                                                                          |
| 11    | [US-11](US-11-vietnamese-strings-slugs-and-the-app-protocol.md)               | Vietnamese strings, slugs, and the app protocol             | MS-1      | Done        | Required                                                         | US-07                                                                                                          |
| 12    | [US-10](US-10-logging-and-secret-sanitizer.md)                                | Logging and secret sanitizer                                | MS-1      | Done        | Required                                                         | US-08                                                                                                          |
| 13    | [US-09](US-09-first-launch-name-and-output-folder.md)                         | First launch: name and output folder                        | MS-1      | Done        | Required                                                         | US-08, US-11                                                                                                   |
| 14    | [US-12](US-12-unsigned-installers-from-ci.md)                                 | Unsigned installers from CI                                 | MS-1      | Done        | Required                                                         | US-09, US-10, US-02                                                                                            |
| 15    | [US-13](US-13-store-and-verify-both-api-keys.md)                              | Store and verify both API keys                              | MS-2      | Done        | Required                                                         | US-12                                                                                                          |
| 16    | [US-14](US-14-per-step-model-settings.md)                                     | Per-step model settings                                     | MS-2      | Done        | Required                                                         | US-08, US-11, US-03                                                                                            |
| 17    | [US-15](US-15-products-characters-and-styles.md)                              | Products, characters, and styles                            | MS-2      | Done        | Required                                                         | US-08, US-11                                                                                                   |
| 18    | [US-16](US-16-library-screens.md)                                             | Library screens                                             | MS-2      | Done        | Required                                                         | US-15                                                                                                          |
| 19    | [US-18](US-18-job-state-machine-and-queue.md)                                 | Job state machine and queue                                 | MS-3      | Ready       | Required                                                         | US-08                                                                                                          |
| 20    | [US-20](US-20-usage-event-on-every-provider-call.md)                          | Usage event on every provider call                          | MS-3      | Ready       | Required                                                         | US-08                                                                                                          |
| 21    | [US-17](US-17-brief-a-carousel.md)                                            | Brief a carousel                                            | MS-3      | Not started | Required                                                         | US-13, US-14, US-16, US-18, US-06                                                                              |
| 22    | [US-19](US-19-generate-script-and-slides-on-the-default-path.md)              | Generate script and slides on the default path              | MS-3      | Not started | Required, new main-process code                                  | US-17, US-18, US-20, US-03, US-06                                                                              |
| 23    | [US-21](US-21-contact-sheet-accept-or-drop.md)                                | Contact sheet: accept or drop                               | MS-3      | Not started | Required                                                         | US-19                                                                                                          |
| 24    | [US-22](US-22-file-the-accepted-folder-and-list-output.md)                    | File the accepted folder and list output                    | MS-3      | Not started | Required                                                         | US-21, US-09                                                                                                   |
| 25    | [US-23](US-23-approval-mode-and-automatic-mode.md)                            | Approval mode and automatic mode                            | MS-4      | Not started | Required                                                         | US-19                                                                                                          |
| 26    | [US-24](US-24-regenerate-marked-slides.md)                                    | Regenerate marked slides                                    | MS-4      | Not started | Required                                                         | US-21, US-19                                                                                                   |
| 27    | [US-25](US-25-retry-failures-per-component.md)                                | Retry failures per component                                | MS-4      | Not started | Required                                                         | US-19, US-21                                                                                                   |
| 28    | [US-26](US-26-resume-after-kill-sleep-and-wake.md)                            | Resume after kill, sleep, and wake                          | MS-4      | Not started | Required                                                         | US-19, US-22                                                                                                   |
| 29    | [US-27](US-27-eight-jobs-in-flight.md)                                        | Eight jobs in flight                                        | MS-4      | Not started | Required                                                         | US-25                                                                                                          |
| 30    | [US-28](US-28-job-timeline-and-error-log.md)                                  | Job timeline and error log                                  | MS-4      | Not started | Required                                                         | US-10, US-18                                                                                                   |
| 31    | [US-29](US-29-save-and-pin-patterns-and-lessons.md)                           | Save and pin patterns and lessons                           | MS-5      | Ready       | Required                                                         | US-15                                                                                                          |
| 32    | [US-30](US-30-show-the-context-the-brief-will-use.md)                         | Show the context the brief will use                         | MS-5      | Not started | Required                                                         | US-29, US-17                                                                                                   |
| 33    | [US-32](US-32-carry-the-pattern-note-onto-the-accepted-piece.md)              | Carry the pattern note onto the accepted piece              | MS-5      | Not started | Required                                                         | US-30, US-22                                                                                                   |
| 34    | [US-31](US-31-compose-a-lesson-from-regeneration-commands.md)                 | Compose a lesson from regeneration commands                 | MS-5      | Not started | Required                                                         | US-29, US-23, US-24                                                                                            |
| 35    | [US-33](US-33-check-for-an-update-and-keep-the-current-version-on-failure.md) | Check for an update and keep the current version on failure | MS-6      | Ready       | Required                                                         | US-12                                                                                                          |
| 36    | [US-36](US-36-vietnamese-launch-and-update-guides.md)                         | Vietnamese launch and update guides                         | MS-6      | Not started | Required for in-app help; the release-page copy is documentation | US-12; update pages depend on US-33                                                                            |
| 37    | [US-35](US-35-check-release-provenance.md)                                    | Check release provenance                                    | MS-6      | Not started | Required                                                         | US-33                                                                                                          |
| 38    | [US-34](US-34-update-without-losing-a-checkpoint-or-a-pending-job.md)         | Update without losing a checkpoint or a pending job         | MS-6      | Not started | Required                                                         | US-33, US-26                                                                                                   |
| 39    | [US-37](US-37-delete-a-finished-local-job.md)                                 | Delete a finished local job                                 | MS-6      | Not started | Required                                                         | US-22                                                                                                          |
| 40    | [US-39](US-39-read-local-metrics-from-tables-and-meta-json.md)                | Read local metrics from tables and `meta.json`              | MS-7      | Not started | Required                                                         | US-20, US-22                                                                                                   |
| 41    | [US-40](US-40-security-pass-on-the-release-build.md)                          | Security pass on the release build                          | MS-7      | Not started | None unless the pass finds a defect                              | US-12, US-13, US-10, US-49, US-60                                                                              |
| 42    | [US-38](US-38-operator-acceptance-on-both-computers.md)                       | Operator acceptance on both computers                       | MS-7      | Not started | None                                                             | US-22, US-23, US-24, US-25, US-26, US-27, US-28, US-31, US-32, US-34, US-35, US-36, US-37, US-46, US-50, US-60 |
| 43    | [US-41](US-41-sign-off-documents-and-v1-0-0.md)                               | Sign-off documents and `v1.0.0`                             | MS-7      | Not started | None                                                             | US-38, US-39, US-40                                                                                            |
| 44    | [US-42](US-42-record-the-remake-design.md)                                    | Record the remake design                                    | MS-8      | Done        | None                                                             | —                                                                                                              |
| 45    | [US-43](US-43-attach-source-media-to-a-remake-brief.md)                       | Attach source media to a remake brief                       | MS-8      | Not started | Required                                                         | US-42, US-17                                                                                                   |
| 46    | [US-44](US-44-generate-and-review-a-carousel-remake.md)                       | Generate and review a carousel remake                       | MS-8      | Not started | Required                                                         | US-43, US-19, US-21                                                                                            |
| 47    | [US-45](US-45-generate-and-review-a-video-remake.md)                          | Generate and review a video remake                          | Next      | Not started | Required                                                         | US-43                                                                                                          |
| 48    | [US-46](US-46-file-an-accepted-remake.md)                                     | File an accepted remake                                     | MS-8      | Not started | Required                                                         | US-44, US-22                                                                                                   |
| 49    | [US-47](US-47-record-the-style-research-design.md)                            | Record the style-research design                            | MS-9      | Done        | None                                                             | —                                                                                                              |
| 50    | [US-48](US-48-attach-downloaded-posts-and-start-style-research.md)            | Attach downloaded posts and start style research            | MS-9      | Not started | Required                                                         | US-47, US-53, US-54, US-16, US-18, US-52                                                                       |
| 51    | [US-49](US-49-write-and-store-post-style-prompts.md)                          | Write and store post style prompts                          | MS-9      | Not started | Required                                                         | US-48, US-13, US-20, US-52, US-54                                                                              |
| 52    | [US-50](US-50-select-a-post-style-on-a-brief.md)                              | Select a post style on a brief                              | MS-9      | Not started | Required                                                         | US-49, US-17                                                                                                   |
| 53    | [US-53](US-53-record-the-attach-pack-style-research-design.md)                | Record the attach-pack style-research design                | MS-9      | Done        | None                                                             | US-47                                                                                                          |
| 54    | [US-54](US-54-record-the-per-post-style-prompt-design.md)                     | Record the per-post style-prompt design                     | MS-9      | Done        | None                                                             | US-53                                                                                                          |
| 55    | [US-55](US-55-record-the-tiktok-research-window-design.md)                    | Record the TikTok research-window design                    | MS-10     | Done        | None                                                             | —                                                                                                              |
| 56    | [US-56](US-56-tiktok-collection-spike.md)                                     | TikTok collection spike                                     | MS-10     | Blocked     | Required, throwaway                                              | US-55, US-02                                                                                                   |
| 57    | [US-57](US-57-record-the-tiktok-collection-spike.md)                          | Record the TikTok collection spike                          | MS-10     | Not started | None                                                             | US-56                                                                                                          |
| 58    | [US-58](US-58-open-tiktok-and-keep-the-sign-in.md)                            | Open TikTok and keep the sign-in                            | MS-10     | Not started | Required                                                         | US-57, US-12, US-11                                                                                            |
| 59    | [US-59](US-59-add-posts-to-the-research-list.md)                              | Add posts to the research list                              | MS-10     | Not started | Required                                                         | US-58, US-48                                                                                                   |
| 60    | [US-60](US-60-extract-listed-tiktok-posts.md)                                 | Extract listed TikTok posts                                 | MS-10     | Not started | Required                                                         | US-59, US-49, US-13                                                                                            |

US-05 is order 4 and US-04 is order 5 because the image batch needs fixtures. US-51 is order 6 so the downloaded-post prompt write could run while US-06 waited on operator review. US-18 and US-20 sit before US-17 so submit, state, and usage land as one generate path. US-31 sits after US-23 and US-24 because composing a lesson needs stored commands. With two engineers (DP-05), US-29 and US-30 may start once US-17 and US-15 are done, and US-31 waits for US-24. US-42–US-44 and US-46 are the carousel remake stories for the MVP (D-36, D-53, D-54, MS-8). US-42 is Done: SD-30 is in `mvp-local.md`. US-44 waits on OD-29 / VAL-16. US-45 video remake stays Next and waits for FR-20–FR-25 in [`next-phase.md`](../../02-product-definition/next-phase.md). Q-20 is closed as D-54. US-47–US-54 are the style-research stories for the MVP (D-43, D-45, D-50, D-55). US-47 is Done: SD-32 is in `mvp-local.md` as history. US-53 is Done: D-42 and SD-33 recorded the attach-pack path as history. US-54 is Done: D-43 recorded one style prompt per kept post. US-51 is Done: the throwaway downloaded-post harness merged in PR #9 (`82027fb`). QE round 3 reported PASS (34 criteria passed, 1 unverifiable: CI green on macOS and Windows, 0 defects). CI run 53124946656 later passed macOS and Windows tests and the three unsigned packages. The harness stayed on the attach-downloaded-posts route, including D-50 explanations, a four-post run, frames and caption on each prompt call, and still frames when a fixture clip is a video file (SD-51). It did not open TikTok or run VAL-18. US-52 is Done: `validation-report.md` records the US-51 harness result, including 3 and 4 prompt writes, empty and URL-only runs, still frames, 200–300 words, and a recorded fail. Six of seven live writes described caption scenes the generated placeholder frames do not show (V-US52-5, DEF-MS0-02). App VAL-17 stays MS-9. VAL-18 stays MS-10. US-48 waits on US-18 so the run can appear on **Hàng đợi**. US-16 is Done. US-49 waits on US-48 and on app VAL-17. US-49 also stops at OD-33 before drop or retry of a research run that is still writing or waiting. US-55–US-60 are the TikTok collection stories (D-56, MS-10). US-55 is Done: SD-48–SD-51 are in `mvp-local.md`. US-56 is Blocked on Q-26 as `mvp-local.md` still records it, on the unnamed TikTok account, and on D-60 versus SD-49. US-58 waits on US-57, OD-34, and the FR-65 lifetime then recorded in `mvp-local.md`. US-59 waits on US-48 so the research screen exists. US-60 waits on US-49 so a finished extract can continue into prompt write. US-38 now waits for US-46, US-50, and US-60. US-40 waits for US-49 and US-60 so the preload review includes style-research and TikTok operations.

## Dependency graph

Hard edges only. A node may start when every incoming story is `Done` and any gate named on the story is closed. The label ends with the status word, and the node color uses that status's class: Not started `notStarted`, Ready `ready`, In progress `inProgress`, Blocked `blocked`, Done `done`.

```mermaid
flowchart TD
  subgraph ms0 [MS-0]
    US01["US-01 Keys · Done"]
    US02["US-02 Repo · Done"]
    US03["US-03 Template · Done"]
    US05["US-05 Fixtures · Done"]
    US04["US-04 Spike calls · Done"]
    US51["US-51 Downloaded-post spike · Done"]
    US06["US-06 Record defaults · Done"]
    US52["US-52 Record research spike · Done"]
  end
  subgraph ms1 [MS-1]
    US07["US-07 Shell · Done"]
    US08["US-08 SQLite · Done"]
    US11["US-11 Strings and protocol · Done"]
    US10["US-10 Logs · Done"]
    US09["US-09 First launch · Done"]
    US12["US-12 Installers · Done"]
  end
  subgraph ms2 [MS-2]
    US13["US-13 API keys · Done"]
    US14["US-14 Model settings · Done"]
    US15["US-15 Catalog records · Done"]
    US16["US-16 Library · Done"]
  end
  subgraph ms3 [MS-3]
    US18["US-18 State machine · Ready"]
    US20["US-20 Usage events · Ready"]
    US17["US-17 Brief · Not started"]
    US19["US-19 Generate · Not started"]
    US21["US-21 Contact sheet · Not started"]
    US22["US-22 File output · Not started"]
  end
  subgraph ms4 [MS-4]
    US23["US-23 Approval and automatic mode · Not started"]
    US24["US-24 Regenerate · Not started"]
    US25["US-25 Retry · Not started"]
    US26["US-26 Resume · Not started"]
    US27["US-27 Eight jobs · Not started"]
    US28["US-28 Timeline · Not started"]
  end
  subgraph ms5 [MS-5]
    US29["US-29 Patterns and lessons · Ready"]
    US30["US-30 Context preview · Not started"]
    US32["US-32 Pattern note on file · Not started"]
    US31["US-31 Compose lesson · Not started"]
  end
  subgraph ms6 [MS-6]
    US33["US-33 Update check · Ready"]
    US36["US-36 Guides · Not started"]
    US35["US-35 Provenance · Not started"]
    US34["US-34 Safe upgrade · Not started"]
    US37["US-37 Delete job · Not started"]
  end
  subgraph ms7 [MS-7]
    US39["US-39 Metrics · Not started"]
    US40["US-40 Security pass · Not started"]
    US38["US-38 Acceptance · Not started"]
    US41["US-41 v1.0.0 · Not started"]
  end
  subgraph ms8 [MS-8]
    US42["US-42 Remake design · Done"]
    US43["US-43 Remake brief · Not started"]
    US44["US-44 Carousel remake · Not started"]
    US46["US-46 File remake · Not started"]
  end
  subgraph ms9 [MS-9]
    US47["US-47 Style-research design · Done"]
    US53["US-53 Attach-pack design · Done"]
    US54["US-54 Per-post prompt design · Done"]
    US48["US-48 Attach downloaded posts · Not started"]
    US49["US-49 Store post style prompts · Not started"]
    US50["US-50 Select post style · Not started"]
  end
  subgraph ms10 [MS-10]
    US55["US-55 TikTok design · Done"]
    US56["US-56 TikTok spike · Blocked"]
    US57["US-57 Record TikTok spike · Not started"]
    US58["US-58 Open TikTok · Not started"]
    US59["US-59 Research list · Not started"]
    US60["US-60 Extract posts · Not started"]
  end
  subgraph nextVideoRemake [Next]
    US45["US-45 Video remake · Not started"]
  end

  US02 --> US03
  US02 --> US05
  US02 --> US56
  US01 --> US04
  US02 --> US04
  US03 --> US04
  US05 --> US04
  US04 --> US06
  US05 --> US06
  US01 --> US51
  US02 --> US51
  US47 --> US51
  US53 --> US51
  US54 --> US51
  US51 --> US52

  US02 --> US07
  US07 --> US08
  US07 --> US11
  US08 --> US10
  US08 --> US09
  US11 --> US09
  US09 --> US12
  US10 --> US12
  US02 --> US12

  US12 --> US13
  US08 --> US14
  US11 --> US14
  US03 --> US14
  US08 --> US15
  US11 --> US15
  US15 --> US16

  US08 --> US18
  US08 --> US20
  US13 --> US17
  US14 --> US17
  US16 --> US17
  US18 --> US17
  US06 --> US17
  US17 --> US19
  US18 --> US19
  US20 --> US19
  US03 --> US19
  US06 --> US19
  US19 --> US21
  US21 --> US22
  US09 --> US22

  US19 --> US23
  US21 --> US24
  US19 --> US24
  US19 --> US25
  US21 --> US25
  US19 --> US26
  US22 --> US26
  US25 --> US27
  US10 --> US28
  US18 --> US28

  US15 --> US29
  US29 --> US30
  US17 --> US30
  US30 --> US32
  US22 --> US32
  US29 --> US31
  US23 --> US31
  US24 --> US31

  US12 --> US33
  US12 --> US36
  US33 --> US36
  US33 --> US35
  US33 --> US34
  US26 --> US34
  US22 --> US37

  US20 --> US39
  US22 --> US39
  US12 --> US40
  US13 --> US40
  US10 --> US40
  US49 --> US40
  US49 --> US60
  US13 --> US60
  US60 --> US40
  US22 --> US38
  US23 --> US38
  US24 --> US38
  US25 --> US38
  US26 --> US38
  US27 --> US38
  US28 --> US38
  US31 --> US38
  US32 --> US38
  US34 --> US38
  US35 --> US38
  US36 --> US38
  US37 --> US38
  US46 --> US38
  US47 --> US48
  US53 --> US48
  US54 --> US48
  US16 --> US48
  US18 --> US48
  US52 --> US48
  US47 --> US53
  US53 --> US54
  US48 --> US49
  US13 --> US49
  US20 --> US49
  US52 --> US49
  US54 --> US49
  US49 --> US50
  US17 --> US50
  US50 --> US38
  US60 --> US38
  US39 --> US41
  US40 --> US41
  US38 --> US41

  US42 --> US43
  US17 --> US43
  US43 --> US44
  US19 --> US44
  US21 --> US44
  US43 --> US45
  US44 --> US46
  US22 --> US46

  US55 --> US56
  US56 --> US57
  US57 --> US58
  US12 --> US58
  US11 --> US58
  US58 --> US59
  US48 --> US59
  US59 --> US60

  class US17,US19,US21,US22,US23,US24,US25,US26,US27,US28,US30,US32,US31,US36,US35,US34,US37,US39,US40,US38,US41,US43,US44,US45,US46,US48,US49,US50,US57,US58,US59,US60 notStarted
  class US18,US20,US29,US33 ready
  class US56 blocked
  class US01,US02,US03,US04,US05,US06,US07,US08,US09,US10,US11,US12,US13,US14,US15,US16,US42,US47,US51,US52,US53,US54,US55 done

  classDef notStarted fill:#f4f4f5,stroke:#52525b,color:#18181b
  classDef ready fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a
  classDef inProgress fill:#fef3c7,stroke:#b45309,color:#78350f
  classDef blocked fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
  classDef done fill:#dcfce7,stroke:#15803d,color:#14532d
```

Critical path through stories: US-01 → US-04 → US-06 → US-19 → US-25 → US-27, then US-34 → US-38 → US-41. US-07 → US-12 → US-13 joins that path at US-17. US-51 → US-52 joins the research path at US-48 and does not block MS-3. US-56 → US-60 joins acceptance at US-38 after the TikTok gates close, and does not block MS-3 or the attach path. US-29 → US-30 may run beside US-23 → US-27 when DP-05 assigns a second engineer. US-31 still waits on US-24.

## Notes

With one engineer, MS-5 follows MS-4. This index does not close delivery-plan stage exit. DP-05 and ED-1 remain the blockers named there. OD-28 is resolved as SD-27 (public repository, public update feed). OD-16 is resolved as SD-29 (marketing industry standard for mobile). OD-14 is resolved as SD-52. OD-15 shared-key demonstration is resolved as SD-53. OD-15 key-entry path is resolved as SD-55. OD-17 starting values are SD-54. DP-02 is resolved: macOS Apple silicon (M1, arm64), Windows x64, and Windows ARM64. The first story an engineer can write code for, once a remote exists, is US-02. The first story that spent provider money was US-04. US-51 spent the next paid MS-0 calls on `claude-haiku-5-5`.

Carousel remake is in the MVP (D-36, SD-30, SD-43). US-32 still carries only a pattern note and a source link on an original brief. US-42 recorded the remake design. US-43, US-44, and US-46 implement carousel remake without changing Done stories. US-43 also fills the remake topic in Vietnamese when a style prompt was written from that carousel (D-48, NFR-01), waits at that filled topic in approval mode, accepts source slides from another channel (D-54), and has no rights-confirmation step (D-53). Extracted style-research slides are not remake source until Q-27 is answered. A remake follows the source count, not the original-brief 2–20 guard (SD-45). US-45 stays Next. Visual-style research from downloaded posts the operator attaches is in the MVP (D-43, D-45, SD-35). US-47 recorded the first design. US-53 recorded the attach-pack revision as history. US-54 recorded the per-post prompt revision. US-51 and US-52 spike the fixture downloaded-post path and the low-cost prompt write in MS-0, using D-50 explanations, a four-post run (D-55), frames and caption on each call, and still frames for a video clip (SD-51). US-48 attaches downloaded posts with no maximum count and lists the run on **Hàng đợi**. US-49 writes and stores one prompt per attached post, including D-50 default explanations, criteria adjustment, Vietnamese remake topic fill, Chromium still frames (SD-51), approval waits, SD-46 dispatch, and SD-47 failed-run retry or drop. US-49 stops at OD-33 before drop or retry of a run that is still writing or waiting. US-50 selects a stored post style on a brief. TikTok collection is the second style-research route (D-56, SD-48–SD-51). US-55 recorded that design. US-56 and US-57 spike VAL-18 after the Q-26, account, and sign-in-lifetime gates close. US-58 opens TikTok in an isolated window. US-59 adds listed posts. US-60 extracts those posts into a style-research run. Hand attach stays. US-15 and US-16 require packaged-good pack shot, label, and size (D-52) and allow a packaged product that is not hair-care (D-13). US-17 allows any named pair (D-06). US-19 uses the original-brief 2–20 guard (SD-45). US-19 and US-21 place the featured product and character on the slides the story assigns them to (D-51). US-19 waits for default script approval. US-23 adds send-back and automatic mode. US-27 counts eight carousel jobs; a style-research run sits outside that cap (SD-46). US-29 includes pattern add (FR-18) and lesson add, update, and remove.

US-03 is Done: `prompts/carousel/script.vi.md` and `config/model-config.v1.json` exist; the operator accepted v1 as ok for now on 2026-12-23. US-01, US-02, US-05, US-07, US-08, US-11, US-10, US-09, and US-12 are Done. QE round 1 passed US-05 (verdict PASS, 17 criteria passed, 2 unverifiable, 0 defects). The two unverifiable criteria are operator lock photographs in `spikes/ms0/locks/` (ED-2) and CI green on macOS and Windows. US-04 is Done (2026-12-24): QE round 3 reported PASS (18 criteria, 0 defects, 1 unverifiable: CI green on macOS and Windows). Harness code merged in PR #6 (`8de408c`) and the follow-up in PR #7 (`88e986a`). Live VAL-03 wrote 20 script JSON files and live VAL-04 wrote 72 `1080x1920` JPEGs and 9 contact sheets. On 2026-12-29 those default-model artifacts are in tracked `spikes/ms0/sample-execution/output/`. Gitignored `spikes/ms0/locks/` is still absent. Gitignored `spikes/ms0/output/val-17/` is present after the 2027-01-02 live style-research rerun. US-04 command wall clock is in [iteration-report.md](../../08-measurement-iteration/iteration-report.md). US-06 is Done (2027-01-02): `validation-report.md` records VAL-03 Pass and VAL-04 accepted by Trân and Trúc. DP-03 keeps the SD-21 defaults. SD-52, SD-53, and SD-54 record the OD-14, OD-15 demonstration, and OD-17 starting-value answers. The high-quality image batch was not rerun. US-51 is Done (2027-01-02): QE round 3 reported PASS (34 criteria passed, 1 unverifiable: CI green on macOS and Windows, 0 defects). Harness code merged in PR #9 (`82027fb`). CI run 53124946656 passed `test (macos-15)`, `test (windows-latest)`, and the three unsigned package jobs. The live four-post run wrote 4 prompts. The three-post run wrote 3 prompts. `clip-phone-pour` recorded `usedStillFrames: true`. US-52 is Done (2027-01-02): `validation-report.md` records that harness result. The live rerun wrote 3 and 4 prompts. Six of seven live writes described caption scenes the generated placeholder frames do not show. US-01 keys are configured via `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` environment variables. Console project, spend-limit, and `last4` details are still unrecorded. SD-53 records that two offline profiles do not need to demonstrate the same studio keys. US-07 does not build or publish installers. QE round 3 passed US-12 (verdict PASS, 14 criteria passed, 2 unverifiable, 0 defects). US-14 is Done (2027-01-02): QE round 1 reported PASS (19 criteria passed, 1 unverifiable: CI green on macOS and Windows, 0 defects). Implementation merged in PR #14 (`857c8a7`). CI run 53273829801 passed `test (macos-15)`, `test (windows-latest)`, and the three unsigned package jobs. **Cài đặt** shows the US-06 defaults and writes `script`, `rewritePrompts`, `image`, and `imageQuality` on the profile. A settings change does not walk existing jobs; job snapshot stays US-17. US-15 is Done (2027-01-02): QE round 1 reported PASS (31 criteria passed, 1 unverifiable: CI green on macOS and Windows, 0 defects). Implementation merged in PR #16 (`95daa96`). CI run 53276728653 later passed `test (macos-15)`, `test (windows-latest)`, and the three unsigned package jobs. Catalog persistence stores packaged-good products, characters, and `kind: manual` styles with content-addressed lock images and revisions. **Thư viện** screens are US-16. US-16 is Done (2027-01-02): QE round 1 reported PASS (21 criteria passed, 1 unverifiable: CI green on macOS and Windows, 0 defects). Implementation merged in PR #18 (`5885fc1`). CI run 53279773257 later passed `test (macos-15)`, `test (windows-latest)`, and the three unsigned package jobs. **Thư viện** lists products, characters, and `kind: manual` styles. Create, edit, and archive use the US-15 operations. A product form requires pack shot, label, and size. A packaged product whose type is not hair-care can be saved. A stale edit shows the Vietnamese conflict and reloads the record. Prior revisions are listed. Patterns and lessons stay US-29. US-18 and US-20 are Ready on US-08. US-29 is Ready: US-15 is Done and its gate is closed. US-33 is Ready: US-12 is Done and its gate is closed. US-13 is Done (2027-01-02): QE round 3 reported PASS (28 criteria passed, 2 unverifiable, 1 minor defect). The two unverifiable criteria are Windows packaged VAL-11 and the Windows owner-only ACL on `credentials.enc`. Implementation merged in PR #12 (`eb71a60`). CI run 53268355404 passed `test (macos-15)`, `test (windows-latest)`, and the three unsigned package jobs. Operators type or paste both keys into the first-launch and **Cài đặt** form. Later reads return `last4` only. **Brief mới** stays disabled until both keys are valid. US-17 stays Not started because US-18 is not Done. US-28 stays Not started because US-18 is not Done. US-36 stays Not started because US-33 is not Done. US-40 stays Not started because US-49 and US-60 are not Done. US-52 is Done: the harness write-up is in `validation-report.md`. US-48 stays Not started because US-18 is not Done. US-53 is Done: D-42 and SD-33 are recorded. US-54 is Done: D-43 and SD-34 are recorded. US-55 is Done: SD-48–SD-51 are recorded. US-56 is Blocked: US-55 and US-02 are Done, and Q-26 as `mvp-local.md` still records it, the unnamed TikTok account, and D-60 versus SD-49 still stop the spike. US-57 stays Not started because US-56 is not Done. US-58 stays Not started because US-57 is not Done. US-59 stays Not started because US-58 and US-48 are not Done. US-60 stays Not started because US-59 and US-49 are not Done. US-38 stays Not started because US-60 is not Done, unless `mvp-local.md` later drops the TikTok route.
