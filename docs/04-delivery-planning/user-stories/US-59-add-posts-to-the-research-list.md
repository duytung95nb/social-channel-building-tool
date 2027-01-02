# US-59 — Add posts to the research list

| | |
| --- | --- |
| ID | US-59 |
| Order | 59 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-10 |
| Work | WB-99 |
| Coding | Required |
| Depends on | US-58, US-48 |
| Blocks | US-60 |
| Gate | VAL-18 records which address forms can be recognized without a request, including short share links. Do not accept a short share link unless that record says it can. |
| Traces | FR-57, FR-66, AC-33, D-56, NG5, SD-48, SD-50, VAL-18 |

## Story

As an operator, I want to add a TikTok post to the research list by pasting its URL or clicking **Thêm bài này**, so extraction later saves only the posts I chose.

## Done when

**Thêm bài này** is enabled only while the research window’s address is a TikTok post. The main process reads that address itself. The operator can also paste a post URL, including a short share link only if VAL-18 recorded that it can be recognized without a request. Adding downloads nothing (FR-66). The list shows each link with `Chờ tải`, `Đang tải`, `Đã tải`, or `Lỗi` and a reason. The operator can remove a link that is not being extracted. A link that is not a TikTok post, or is already on the list, is not added, and the app says why. A TikTok search page is rejected. `researchLinks` holds no cookie, media address, or media. A pasted TikTok post URL joins this list and does not attach a post (FR-57). Hand attach still works without a TikTok sign-in. Tests: add by URL, add with **Thêm bài này**, duplicate left as one entry, search page rejected, non-TikTok URL rejected, add downloads nothing.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-59).
Read Flow H steps 3–4, FR-66, FR-57, and the researchLinks operations in mvp-local.md.
Stop until VAL-18 records the address forms this recognizer may accept.

Build researchLinks, addResearchLink, addCurrentPost, and removeResearchLink. Accept only an https TikTok address the recognizer accepts as a post. addCurrentPost is accepted only from the research window toolbar. Do not make a request when adding. Do not extract in this story. Do not fetch a remake URL.
```

## Coding plan

1. Stop until US-58 and US-48 are Done and VAL-18 records the accepted address forms.
2. Add the `researchLinks` table and the four list operations.
3. Show the list on **Nghiên cứu phong cách** with Vietnamese status labels.
4. Test add, duplicate, reject, and that add saves no media. Leave extraction to US-60.
