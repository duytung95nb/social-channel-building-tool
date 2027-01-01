# US-60 — Extract listed TikTok posts

| | |
| --- | --- |
| ID | US-60 |
| Order | 60 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-10 |
| Work | WB-100 |
| Coding | Required |
| Depends on | US-59, US-49, US-13 |
| Blocks | US-38, US-40 |
| Gate | VAL-18 records the page-data location, media-host allowlist, and encodings. OD-33 now also covers drop or retry of a run that is still extracting. Do not invent that answer. |
| Traces | FR-54, FR-57, FR-61, FR-67, FR-68, NFR-10, AC-33, AC-34, D-56, NG15, SD-50, SD-51, SD-46, SD-47, VAL-18, Q-27, OD-33 |

## Story

As an operator, I want **Bắt đầu tải** to save each listed TikTok post as slides or a video file, so style research can write a prompt from posts I collected without a separate download tool.

## Done when

**Bắt đầu tải** creates a style-research run and extracts the list one post at a time, in approval mode and in automatic mode (FR-67). Extraction uses `session.fetch` on `persist:tiktok` and starts only from an operator action. A photo post is saved as ordered images. A video post is saved as one video file. Each completed post becomes an attached post with `origin: extracted` and leaves the list. When every link is saved or failed, and at least one post is attached, the run continues at Flow G step 2 (US-49). If every link failed and nothing was attached by hand, the run is `failed`, no Claude call starts, and SD-47 applies. A failed link stays listed with **Thử lại**, **Xoá**, and **Đính kèm tệp** (FR-68). Until the operator approves the criteria, a recovered post joins the same run. After that, it starts a new run **(design reading)**. A photo post with any missing slide fails and its partial files are removed. Extraction sits outside the eight carousel-job cap (SD-46) and needs no AI keys; the prompt write still does (FR-46). Missing keys still allow extract. Not signed in, captcha, or a TikTok refusal stops extraction and asks the operator. The studio does not solve a captcha or retry a 401, 403, 429, or captcha automatically (NG15). Network loss, sleep, quit, or crash keeps saved posts, returns the interrupted link to `Chờ tải`, removes partial files, and waits for **Tiếp tục tải**. Extracted slides are not remake source until Q-27 is answered. Regenerating a style prompt reads the kept files and does not fetch the post again (FR-61). Still frames for a clip follow SD-51. Tests use saved fixture pages, not live TikTok. Live AC-33 and AC-34 run on the finished app.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-60).
Read Flow H steps 5–7, the extract step, SD-50, SD-51, FR-67, FR-68, NG15, Q-27, and OD-33 in mvp-local.md.
Stop until US-57 recorded a VAL-18 pass. Stop until VAL-18 records the media-host allowlist. Stop at OD-33 before drop or retry of a run that is still extracting.

Build startExtraction, resumeExtraction, and retryResearchLink. Extract one listed post at a time through persist:tiktok session.fetch. Save a photo post as ordered images and a video post as one video file. Move files into place only when every file of that post is saved. Do not extract a post that is not on the list. Do not solve a captcha, copy request signing, change the browser identity, or use a proxy. Do not add an HTTP, cookie, or browser library. Do not bundle ffmpeg. Do not start a remake from extracted slides. Do not invent an OD-33 answer for a run that is still extracting.
```

## Coding plan

1. Stop until US-59, US-49, and US-13 are Done and the Gate row is closed.
2. Add the extract step, pending folder, `origin: extracted`, and the three extraction operations.
3. Continue a finished extract into the US-49 prompt-write path. Keep hand attach as the fallback.
4. Test with fixture pages: photo post, video post, missing slide, unavailable post, signed-out stop, interrupt and **Tiếp tục tải**, all-failed run, and no remake pick of extracted slides.
5. Run AC-33 and AC-34 on the packaged app with the named account. Record M20 as tracked evidence.
