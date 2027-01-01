# US-48 — Attach downloaded posts and start style research

| | |
| --- | --- |
| ID | US-48 |
| Order | 50 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-9 |
| Work | WB-91, WB-92 |
| Coding | Required |
| Depends on | US-47, US-53, US-54, US-16, US-18, US-52 |
| Blocks | US-49, US-59 |
| Gate | — |
| Traces | FR-01, FR-46, FR-54, FR-55, FR-56, FR-57, FR-61, NFR-06, D-45, D-55, D-56, SD-35, SD-44, SD-46, SD-51, AC-28 |

## Story

As an operator, I want to start visual-style research by attaching downloaded clips and carousels I already saved, so the studio learns from posts I chose without a network fetch.

## Done when

**Nghiên cứu phong cách** starts when the operator attaches downloaded posts. The run stays on this computer and appears on **Hàng đợi** (FR-54). The other operator has no route to that run. A run with no attached post and an empty research list does not start. A run with four attached posts also starts. One run has no maximum post count (D-55). On this attach route, a pasted URL does not attach a post. After US-59, a TikTok post URL joins the research list and still attaches nothing until extraction saves its files (FR-57, FR-66). Hand attach works without a TikTok sign-in. There is no network picker, channel-naming step, or channel-approval step. Attached files are copied under `style-research/{styleId}/` and stay until the operator regenerates that post’s style prompt (NFR-06). Those files are not catalog brand-lock images. A clip may be `mp4`, `mov`, or `webm`; still frames wait for US-49 and SD-51. Missing keys do not block attach; the prompt write waits until both keys are present (FR-46, US-49). The run does not count toward the eight concurrent carousel jobs (SD-46). This attach route does not list channels or fetch posts. Extraction of a listed TikTok post is US-60, not this story. Tests: no attached post, four attached posts, URL-only attach, accepted image and clip types, rejected other types, run listed on **Hàng đợi**.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-48).
Read Flow G, SD-35, SD-44, SD-46, D-45, and D-55 in docs/03-solution-design/mvp-local.md.

Implement startStyleResearch and attachStyleResearchPosts in the main process and the Nghiên cứu phong cách screen. Start the run from attached downloaded posts. List the run on Hàng đợi. Do not cap the attached-post count. A four-post run must start. Missing keys may still attach posts. Do not add a network picker, channel naming, or channel approval. Do not write style prompts in this story. Do not count this run against the eight carousel-job cap. Do not call a network API. Do not open TikTok or extract a listed post in this story. Do not invent a vendor. Do not implement drop or retry of an in-progress or waiting run; that remains OD-33.
```

## Coding plan

1. Stop until US-52 and US-18 are Done and SD-35 is recorded in `mvp-local.md`.
2. Add `styleResearchRuns` and `styleResearchPosts` for the attach path.
3. Build the Vietnamese research screen that starts from attached downloaded posts, and list the run on **Hàng đợi**.
4. Test a run with no attached post, a four-post run, a URL-only attach, queue listing, attach while keys are missing, and that files stay under `style-research/{styleId}/`.
