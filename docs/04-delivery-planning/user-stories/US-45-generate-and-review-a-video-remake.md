# US-45 — Generate and review a video remake

| | |
| --- | --- |
| ID | US-45 |
| Order | 47 |
| Status | Not started |
| Blocked by | — |
| Milestone | Next |
| Work | WB-83 |
| Coding | Required |
| Depends on | US-43 |
| Blocks | — |
| Gate | video path FR-20–FR-25 designed and built |
| Traces | FR-50, FR-24, FR-52, AC-26, C6, D-35, D-36, D-53, D-54 |

## Story

As an operator, I want a video remake to replace the source character and product on the attached clip, so the new video keeps the source shot order and carries my brief’s pair.

## Done when

A source video remake produces replacement shots of at most 10 seconds in source order, using the Genjutsu path in FR-24. The operator can provide that source clip from another social channel (D-54). The remake brief records no rights confirmation (D-53). The operator can review, and the job can assemble or pull out to CapCut under FR-23. The brief’s product and character are the pair on the job. This story is Next, not MVP. It stays Not started until the video path exists. Q-20 is closed as a product input rule; provider acceptance of video source remains a Next-phase risk.

## Coding prompt

```text
This is Next video remake work (US-45), not MVP. Read docs/04-delivery-planning/user-stories/README.md.
Read D-35, D-36, D-53, D-54, and FR-52 in docs/02-product-definition/product-definition.md. Read FR-24, FR-50, AC-26, and C6 in docs/02-product-definition/next-phase.md.
Stop until FR-20–FR-25 are designed and built. Do not add video remake to the desktop MVP.

Generate a video remake from an attached source clip, including a clip saved from another social channel. Do not add a rights-confirmation step. Replace character and product. Keep shots at most 10 seconds and in source order. Follow the video repair and assembly rules already designed for original video.
```

## Coding plan

1. Stop until US-43 is Done and the video path FR-20–FR-25 exists. Q-20 is already closed as D-54.
2. Implement video remake on the Genjutsu path once that design exists.
3. Keep source media as a job input.
4. Test shot order, replacement path, and the brief’s pair.
5. File the accepted video remake with the same remake metadata as US-46.
