# Ideation & Discovery — 20× output, same 2 people

Source process: `CreateProductProcess.md` (carousel + video). The observed work is hair-care.
Status: proposal, with the volume, mix, catalog, and publishing answers filled in. Items marked **(assumption)** still need a time log or a look at the real folder before they are treated as measured.

**Scope note (D-13, 2026-12-14):** Product definition now says this studio is not a hair-care channel. The catalog can hold other products. This file stays the hair-care evidence: volumes, keywords, and failure notes below were not observed for other product types. See D-13 in [`product-definition.md`](../02-product-definition/product-definition.md).

**Scope note (D-14, 2026-12-14):** The initial release does not use the shared queue described below (the generalist pool, direction F, and answer 6). Each operator works their own jobs. The only shared place in that release is approved patterns, and a generation loads the submitting operator’s own patterns by default. The shared queue remains a later target (FR-42). D-16, below, revises which records the other operator can view. The evidence in this file is unchanged.

**Scope note (D-16, 2026-12-14):** Products, characters, style, created patterns, and lessons learned are visible to both operators. A brief still applies and loads the submitting operator’s own records by default. The other operator’s records are used when that brief selects them. Selection does not copy a record into the selector’s default set and does not grant edit rights. Queues and output stay with the creating operator. Direction C’s shared catalog and direction F’s shared queue are not the initial-release rule. The evidence in this file is unchanged. See D-16 in [`product-definition.md`](../02-product-definition/product-definition.md).

**Scope note (D-15, 2026-12-14):** The weekly slate in “What to build first” item 5 is Later in the product definition (JTBD-6), not part of the next build after the carousel path. Approved patterns in the initial release are separate from that sitting.

**Scope note (D-17, 2026-12-14; superseded by D-29, 2026-12-15):** Section 5 below records one shared Claude plan and two ChatGPT plans. D-17 initially required each operator to spend Claude and ChatGPT tokens on their own accounts (with D-24 deferring a shared pool to FR-47). On 2026-12-15, **D-29** revised that decision: the studio uses one single Anthropic API key and one single OpenAI API key (pay-as-you-go official developer APIs, separate from the consumer subscriptions in section 5), and each operator enters those keys manually during setup. Higgsfield packs in the cost table are unchanged. The evidence in this file is unchanged. See D-17, D-24, and D-29 in [`product-definition.md`](../02-product-definition/product-definition.md).

**Scope note (D-18–D-24, 2026-12-14):** Product definition records these answers. Output is grouped by operator (D-18). Publish is TikTok only for now (D-19); answer 5’s “other social networks” is not a current destination. Both operators run both formats, and the first phase builds carousel only (D-20). A carousel is a typical TikTok carousel meant to stay friendly to TikTok’s algorithm; the ~8 slide row below stays a timing sketch (D-21). Generation latency is the platforms’ ordinary latency, measured after release, and 8 jobs run at once (D-22). Styles and product types are operator-defined; an operator selects a stored style or creates one (D-23). Claude and ChatGPT stay on each operator’s own accounts so the product creates trust and customization, rather than attaching operators to the product (D-24). The evidence in this file is unchanged.

**Scope note (D-35, 2026-12-27; revised by D-36 the same day):** Product definition includes remaking a piece found on another social channel, with the studio’s product and character replacing the source pair. D-36 puts carousel remake in the desktop MVP. Video remake stays Next. Direction A still stores a pattern and a source link, and still does not keep another brand’s frames as library assets. A remake job may hold operator-supplied source media as that job’s input. A remake still does not search Douyin, TikTok, or RedNote. D-38 later adds a separate style-research stage. D-40 first set Douyin as its first network. D-42 revises that stage to operator-attached channel packs on Douyin, TikTok, and RedNote. D-43 stores a style prompt per kept post. This file’s research evidence is unchanged. See D-35, D-36, D-40, D-42, and D-43 in [`product-definition.md`](../02-product-definition/product-definition.md).

**Scope note (D-37, 2026-12-27):** Product definition selects lessons learned on a brief by default. Each lesson names the generate-prompt phase or the generate-final-output phase, and the AI provider for that step receives the selected lessons for that step, including what was done correctly. This file’s research evidence is unchanged. See D-37 in [`product-definition.md`](../02-product-definition/product-definition.md).

**Scope note (D-38, 2026-12-29; Q-21–Q-24 answered the same day; D-40 and D-41 the same day; revised by D-42 and D-43 the same day):** Product definition adds a style-research stage and places it in the desktop MVP (Q-21). D-40 first set Douyin as the only network. D-42 replaces automated listing and fetch with operator-attached channel packs on Douyin, TikTok, and RedNote. D-43 stores a style prompt per kept post instead of one blended prompt per channel. The operator picks a network, enters a short request, names up to 10 channels, approves the channels worth learning from, attaches the candidate clips and carousels they already saved, and the studio stores a style prompt for each of that channel’s 3 most viral attached posts published in the previous 6 months (D-41, D-43). Viral ranking follows marketing standards (D-39, Q-23). A brief uses a stored post style prompt only when the operator selects it (Q-22). Kept posts stay until the operator regenerates that channel’s kept set (Q-24). Per-piece search stays out. A remake still starts from media the operator already saved. The studio does not fetch a pasted URL. Publish destination stays TikTok (D-19). This file’s research evidence is unchanged. The SOP still records manual search on Douyin, TikTok, and RedNote. See D-38, D-39, D-41, D-42, and D-43 in [`product-definition.md`](../02-product-definition/product-definition.md).

## Goal

Trân and Trúc keep producing the channel. Headcount stays at 2. A finished piece is either a carousel or a video. In a normal week they finish about **100** of them **(assumption)**.

Growth is split by format:

| | Today (assumption) | Target | Multiple |
| --- | ---: | ---: | ---: |
| Carousel (80%) | 80 / week | 1,600 / week | 20× |
| Video (20%) | 20 / week | 100 / week | 5× |
| All pieces | 100 / week | 1,700 / week | 17× |

Carousel is the volume bet. Video grows, and it grows inside a much smaller multiple. Over a 5-day week that is about **20 pieces a day today** and about **340 a day** at the target (320 carousels + 20 videos).

The work today is a craft loop: find references on Douyin, TikTok, and RedNote → Claude writes the script and prompts → ChatGPT or Higgsfield generates → a person checks character, product, and story → fix and, for video, cut in CapCut. That loop produces good pieces and a low ceiling. Scaling it means changing who does which step, while the taste bar stays with the same two people.

## The number that decides the design

The SOP records machine time per step. The week count above is the volume to design against. The two do not yet agree, and the time log is what closes the gap.

Step timing from the SOP, as a per-piece sketch:

| Piece | Human time (sketch) | Machine wait (serial today) |
| --- | ---: | ---: |
| Carousel, ~8 slides, some image fixes | ~70 min | ~60–80 min in ChatGPT |
| Short video, often one regen, then CapCut | ~70 min | ~10–20 min in Higgsfield |

A 100-piece week at ~70 minutes of hands each is about 117 person-hours. Two people on a normal week have less than that, so the lived average is shorter than the sketch, machine wait is already partly unattended, or both. Use **100 finished pieces a week** as the baseline. Use the step sketch only to see which minutes the pipeline has to take.

At the target, two people and ~6 focused hours a day give about **2 minutes of human attention per finished piece** (340 pieces, ~720 minutes). Generation wait can stay long only if many jobs run at once. If each piece still needs a large fraction of an hour of hands, 1,700 a week is out of reach for the same two people.

So the product is a queue plus an exception list. It is a way for two editors to brief, pick a product and a character, and approve, while research, prompting, generation, first-pass checks, and assembly run without them in the middle. Both operators are generalists **(assumption)**, so the queue is one shared pool. There is no carousel seat and no video seat.

## Who has the problem

The users are the two operators. The channel owner feels the result (not enough posts). The pain sits in the operators’ day:

- They already know a good reference, a good slide, and a broken hand when they see it.
- They lose the day moving context between Claude, ChatGPT, Higgsfield, and CapCut.
- Each person’s brand knowledge lives in their own chats and their own subscriptions.

A tool that asks them to prompt more carefully will not 20× anything. A tool that removes the trips between apps, and only brings back pieces that need a taste call, matches how they already work.

## Problem spots

Each spot below is a place the current SOP spends human time that does not compound. Together they explain why two people cap out.

### 1. Research starts over for every piece

Douyin, TikTok, and RedNote are searched with the same hair keywords (`rụng tóc`, haircare, hair routine, nang tóc, and the rest). Good ideas are saved as raw material for one chat, then the next piece opens a new search.

The judgment is real (“ý tưởng hay, cách kể chuyện cuốn, hình ảnh phù hợp”) and it is trapped in the session. Patterns that worked — hook shape, slide rhythm, before/after, product-in-hand — are not a library the next brief can pull from.

At 20×, hunting references per post is the first thing that breaks. One person cannot browse 20× more videos and still make the posts.

### 2. The person is the integration between tools

The SOP is explicit about the handoffs:

- The same research is pasted to both Claude and ChatGPT.
- Claude’s slide prompts are copied into ChatGPT.
- The product photo is re-attached to lock packaging.
- For video, reference images, the scene list, and the 14-layer prompt file go to Claude, then the finished prompt and the images go to Higgsfield.
- A second failure means sending the bad video back to Claude for a full prompt rewrite.

Every handoff is a few minutes, a chance to drop the product lock, and a reason jobs stay serial. At ~2 minutes of attention per piece, this layer has to be the system. The person should touch the brief and the result.

### 3. Quality is discovered after the spend

Carousel check is visual and late: story, product, character. A wrong slide is a new prompt and a new generation (5–10 minutes per asset, including the fix).

Video is harsher. Clips over 10 seconds usually have a few broken scenes, then a regen, then a CapCut stitch. The repair rule is already two strikes: regen the same prompt once, and only then ask Claude to rewrite. Copyright or logo trouble still burns 5–10 minutes before Higgsfield returns nothing.

Credits and minutes are spent to learn what a lock file plus a check could have caught: wrong pack shot, drifted face, warped hands, a scene that does not match the beat sheet.

### 4. Long videos are assembled by hand because the model breaks them

The SOP already admits the production method for anything over ~10 seconds: generate, find the bad scenes, regenerate, cut the good parts together in CapCut. Seedance 2.5 carries original scenes; Genjutsu swaps character or product into an existing clip. Both still land in the same repair loop.

Scaling long single generations multiplies failures. The reliable unit hiding in the current process is the **short scene**, with CapCut as the assembler. Today the assembler is a person.

### 5. The studio is split across two accounts and two chat histories

ChatGPT, Claude, and Higgsfield are billed per person (two ChatGPT plans, two Higgsfield packs, a shared Claude plan, CapCut Pro). There is no shared character bible, product lock, approved prompt fragments, or output board. If Trân starts a carousel, Trúc cannot safely continue it without re-reading the chat.

Headcount stays at 2, so this is about coverage and handoff through the day, and about one queue both people can clear.

### 6. Taste is unpublished, so a batch cannot be trusted

The operators can reject a dull hook or a stiff face. That standard is not written as checks a model can apply before a human looks. Until the obvious failures are encoded (product shape, face reference, forbidden logos, scene order), every extra generation becomes another review. Review time, not generation time, becomes the new ceiling — and a long review on each piece cannot clear ~340 pieces a day. How many pieces they kill on that pass is deferred; it is not a design input yet.

## What stays with the two people

These are the minutes inside the ~2 minute budget. Everything else is a candidate to move into the pipeline.

| Decision | Why it stays human |
| --- | --- |
| Theme and angle for the day or week | Channel voice and what the brand is willing to say |
| Approve or kill a reference pattern | “Cuốn” is a taste call |
| Approve character, product, and scene locks when they change | A bad lock poisons the whole batch |
| Accept, regenerate, or drop a finished piece | Final brand call |
| Escalate a weird failure the checker has not seen | Keeps the checker honest |

Script typing, prompt copying, first-pass image repair, blind regens, and routine CapCut stitches are the pool of time 20× has to take back.

## Solution directions

Six directions, in the order they unlock the 2-minute budget. Each one maps to a problem above. None of them asks the team to “use AI harder” inside the same chats.

### A. Reference library and a weekly slate

A good week already lives in a **folder of finished pieces** — the carousels and videos themselves, not a chat log and not a bookmark list. The library should be that folder: each output kept with the product, the character, the format, and the pattern it used (hook, story shape, visual style, product moment), plus a pointer back to the Douyin, TikTok, or RedNote source when there was one.

Once or twice a week they spend a block approving a slate from that folder: topic, pattern, which of the 30 products, which of the 30 characters, format. That block is where taste is applied in bulk. The pipeline then produces the slate without another search.

Store the **pattern** (how the story is told) and a pointer to the source. Do not store or regenerate another brand’s logo, pack, or exact frames. The SOP already loses 5–10 minutes when copyrighted inputs reach Higgsfield.

### B. One brief, one pipeline, no copy-paste

A brief is: topic, an approved pattern from the output folder, one product chosen from the catalog, one character chosen from the catalog, format, and (for video) the beat list the operator already writes today — “product falls into the basket, then she picks up the bottle and uses it.”

From that brief:

- **Carousel:** slide script, per-slide image prompt, product image attached on every slide, then ChatGPT (or the image model) generation.
- **Video:** the 14-layer Higgsfield prompt filled from the beat list plus locks, then generation.

Claude’s job in the SOP (script, slide split, image prompts, 14-layer prompt, full-prompt rewrite after a failure) becomes a step in the pipeline with the same instructions the team already uses. The operator sees the script before images only when they want that gate. Default is: generate, then review the contact sheet.

### C. A catalog of locks, picked per job

The channel has about **30 products and 30 characters (assumption)**. Each job picks one product and one character. The lock is a row in a catalog both operators share, attached to that job, and injected into every slide and every scene.

- **Product** — pack shot, label, size (“LOCK” in the current carousel step). One record per SKU.
- **Character** — face, hair, wardrobe. One record per face.
- **Style** — the look the channel is allowed to repeat. Shared, and separate from the 30 faces.

This is a catalog with a picker. A single hero SKU and a single face would hide the real work: keeping 60 records clean, and choosing a pair on each brief so 1,600 carousels a week do not collapse onto the two packs someone remembers. Changing a record is an explicit edit, not a sentence buried in a new chat. Which of the 30×30 pairs are actually allowed is still open; until that is known, the brief names the pair and the pipeline uses only that pair.

### D. Scene factory for video

Match the failure mode already in the SOP. Anything that would have been one clip over 10 seconds becomes several shots of ≤10 seconds, generated in parallel from the beat list, then assembled in order.

- First gen fails a check → automatic second gen with the same prompt and inputs (the current “lần 1” rule).
- Second gen fails → rewrite only the broken shot’s prompt and regenerate that shot (the current “lần 2” rule, scoped to the scene).
- Assembly uses the good shots. CapCut remains available for a piece a person pulls out of the queue. It is no longer the default ending of every video.

Seedance 2.5 stays the path for original action. Genjutsu stays the path for swapping character or product into a clip that already works. The queue should know which path a beat uses so credits go to the cheaper reliable path when a performance clip already exists.

### E. A checker in front of the person

Before a piece is queued for Trân or Trúc, automatic checks reject or retry:

- Product pack does not match the lock.
- Face or hair clearly drifted from the character lock.
- Hands, limbs, or text are broken.
- Scene order does not follow the beat list.
- Prompt or references contain a logo or a copyrighted image — fail in seconds, before a 5–10 minute Higgsfield run that returns nothing.

The human queue is “needs a taste call” and “checker is unsure.” Clean passes can stack for a fast approve/reject swipe. That is how review fits in ~2 minutes: most of those minutes are judgment, and the obvious waste never arrives. A target kill rate is out of scope for now. The checker still has to catch pack, face, and broken anatomy, because those failures are what would otherwise eat the 2 minutes.

### F. One shared studio

One queue, one catalog, one output folder, both people. Accounts can stay as they are at first; the work product cannot stay split across two ChatGPT threads. Either person can approve, send back, or pick up what the other left.

Track cost per finished piece (ChatGPT time, Claude, Higgsfield credits, CapCut). Labor stays flat. Credits will not. Higgsfield’s current pack is framed as ~1000 credits for about 5 videos over 10 seconds including repairs, so today’s ~20 videos a week are already on the order of 4,000 credits, and the 5× video target is on the order of **100 videos and ~20,000 credits a week**. Carousels carry the 20× (about 1,600 a week, several images each) and are the plan that has to absorb parallel image generation. Video is a quota inside that credit band, not a second 20×.

## Target day, once this is in place

A planning picture, not a schedule commitment.

| Block | Who | What |
| --- | --- | --- |
| Slate (a few times a week) | Both, ~45–60 min | Approve patterns and the list of briefs. Adjust locks if the product or character changed. |
| Queue through the day | The pipeline | Scripts, prompts, image gens, scene gens, auto-retry, assembly. Many jobs at once. |
| Exception passes | Whoever is on the queue, in short sittings | Swipe contact sheets and cuts. Approve, regenerate one slide or one scene, or drop. |
| Publish | Manual today, to TikTok and other social networks. Automation is a late phase, after pieces are reliably finished. | Same two people post until that phase. The production queue ends at a file in the output folder. |

Rough attention math to re-check after the time log:

- ~320 carousels and ~20 videos a day.
- ~60 minutes/week of slate work, shared, including which product and which character.
- ~2 minutes to clear a piece that the checker already passed (scan a carousel or watch a cut, approve or mark a slide).
- A minority sent back for one more scene or slide, handled by the pipeline again.
- Two people × ~6 hours covers on the order of 340 clearances **only if** most pieces arrive pre-checked and the operator is not pasting prompts.

If clearance takes 10 minutes because the checker is weak, the ceiling falls to a few dozen pieces a day. The checker is the scaling part. The slate is the taste part. Posting stays manual until the late phase, so it is not inside this 2-minute production budget yet. When posting is automated, that budget has to be redrawn to include the publish step.

## What to build first

Order follows how close each step is to the 2-minute budget, and how often the SOP already repeats it. Carousel is first because that is the 20× format. Video is built for a 5× quota, not for 20×.

1. **Carousel pipeline with a catalog picker and a contact-sheet review.** Each job names one of 30 products and one of 30 characters. Carousel rules are stable (Claude script + prompts, ChatGPT images, fix the bad slide). Image gen is 5–10 minutes of wait that should overlap. This is the volume path.
2. **The shared catalog and a single queue** so both generalists work one studio. A finished piece lands in the output folder they already use.
3. **Video as short scenes + auto second gen + assembly**, using the 14-layer structure and the two-strike repair rule already written, sized for ~100 videos a week.
4. **Vision checks** for the chosen pack, the chosen face, and broken anatomy, plus a copyright pre-check before Higgsfield.
5. **Output folder as the pattern library, and a weekly slate**, once pieces in the folder carry product, character, and pattern.
6. **Late phase: post from that folder** to TikTok and the other networks they already publish to. Production is done before this starts.

Doing the library first would organize research the team still has to execute by hand. Building video as if it were the 20× format would multiply the format with the highest failure rate and the highest credit cost. Automating publish before the folder is reliable would post the current repair loop.

## Risks to decide explicitly

- **Review bounce-back.** If a large share of outputs need a prompt conversation, attention climbs back toward a long review per piece and the week target is gone. Track how often a person sends a piece back, without setting a kill-rate goal yet.
- **Credits.** Labor is flat; Higgsfield and image generation are not. Video is a 5× plan (~100 a week, on the order of 20,000 Higgsfield credits if today’s “5 videos per 1,000 credits” holds). Carousel image volume at 1,600 a week is the larger generation bill and has to run in parallel.
- **Catalog drift.** 30 packs and 30 faces means a wrong attachment is a silent brand error at batch size. The brief’s pair has to be the pair that arrives in the folder.
- **Same-looking channel.** A catalog can still emit 1,600 carousels that tell one story. The slate has to vary pattern and hook on purpose, and spread work across the products and characters that should appear. Consistency of the chosen character and pack is the goal; sameness of story is the failure.
- **Reference rights.** Pattern notes and source links are the library. Logos, pack shots of other brands, and frame copies are how Higgsfield runs for 5–10 minutes and then refuses, and how the channel takes on copyright risk.
- **The 14-layer file and the prompt habits are the real spec.** The pipeline should encode that Google Drive structure and the two message templates in the SOP. If the pipeline “simplifies” them, the operators will go back to Claude in a tab, and the handoff problem returns.

## Answers

Recorded from the working session. **(assumption)** means it is the planning number until someone counts a real week or opens the real folder.

1. **What counts as one output, and how many in a normal week?** Either a carousel or a video. About **100 a week (assumption)**.
2. **Mix, and what has to grow?** **80% carousel, 20% video (assumption).** Carousel goes to **20×** (80 → 1,600 a week). Video goes to **5×** (20 → 100 a week).
3. **How many products and characters?** **30 products and 30 characters (assumption).** Each job picks a pair from that catalog.
4. **Acceptable kill rate on the human pass?** Deferred. Not an input for now.
5. **Where do finished pieces publish?** TikTok and other social networks. Posting is **manual today**. Automating it is a **late phase**, after production into the output folder is reliable.
6. **Are the operators specialized?** **Both generalists (assumption).** One shared queue.
7. **What does a good week of references look like?** **A folder of the output products** — the finished carousels and videos. The library matches that folder.

Still unset, and useful before the catalog is built: which of the 30×30 pairs are real, and what appearance lock a product uses when it is not a packaged good (Q-11). Output grouping, networks besides TikTok, and who may define a product type are answered in the D-18–D-24 note above. This file does not answer the appearance-lock question.

## Next discovery step

One week, no new tooling. On the next 5 carousels and 5 videos, log minutes for: search, brief, Claude, paste and generate, regen, CapCut, and the reason for each regen (pack, face, hands, story, copyright, other). Alongside that, note which product and which character the piece used, and drop the finished file in the output folder the way they already do.

That log checks the 100-a-week baseline against real minutes, gives a regenerate rate, and shows whether scene-level video is already how the best pieces get made. After that, the carousel pipeline in section “What to build first” is the first build: one product and one character chosen from the catalog, human minutes per carousel moving toward the clearance budget, machine wait running in parallel, and the file landing in the same output folder.
