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
| Depends on | US-47, US-53, US-54, US-16, US-52 |
| Blocks | US-49 |
| Gate | — |
| Traces | FR-54, FR-55, FR-56, FR-57, FR-61, D-45, D-55, SD-35, SD-44, AC-28 |

## Story

As an operator, I want to start visual-style research by attaching downloaded clips and carousels I already saved, so the studio learns from posts I chose without a network fetch.

## Done when

**Nghiên cứu phong cách** starts when the operator attaches downloaded posts. A run with no attached post does not start. A run with four attached posts also starts. One run has no maximum post count (D-55). A pasted URL does not attach a post. There is no network picker, channel-naming step, or channel-approval step. Attached files are copied under `style-research/{styleId}/` and stay until the operator regenerates that post’s style prompt. The studio does not list channels or fetch posts from a network. Tests: no attached post, four attached posts, URL-only attach, accepted image and clip types, rejected other types.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-48).
Read Flow G, SD-35, SD-44, D-45, and D-55 in docs/03-solution-design/mvp-local.md.

Implement startStyleResearch and attachStyleResearchPosts in the main process and the Nghiên cứu phong cách screen. Start the run from attached downloaded posts. Do not cap the attached-post count. A four-post run must start. Do not add a network picker, channel naming, or channel approval. Do not write style prompts in this story. Do not call a network API. Do not invent a vendor.
```

## Coding plan

1. Stop until US-52 is Done and SD-35 is recorded in `mvp-local.md`.
2. Add `styleResearchRuns` and `styleResearchPosts` for the attach path.
3. Build the Vietnamese research screen that starts from attached downloaded posts.
4. Test a run with no attached post, a four-post run, a URL-only attach, and that files stay under `style-research/{styleId}/`.
