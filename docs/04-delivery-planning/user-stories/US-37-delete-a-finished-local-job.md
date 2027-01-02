# US-37 — Delete a finished local job

| | |
| --- | --- |
| ID | US-37 |
| Order | 39 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-6 |
| Work | WB-64 |
| Coding | Required |
| Depends on | US-22 |
| Blocks | US-38 |
| Gate | OD-21 |
| Traces | OD-21, D-26 deferred, Flow A |

## Story

As an operator, I want to delete a terminal job's drafts from this computer without losing an accepted folder, so the queue stays mine and the filed piece remains the durable copy.

## Done when

The OD-21 SD entry is implemented, including what happens to commands linked from a saved lesson, remake source files that stayed with the job drafts, and how **Đầu ra** lists a filed piece whose job row is gone. The retention sentence in **Cài đặt**, the queue, the job, and **Đầu ra** says the files stay on this computer. There is no 30-day timer. Style-research posts stay until the operator regenerates that post’s style prompt (Q-24); this story does not invent a second deletion rule for those posts. A test deletes an accepted job and still reads the accepted folder.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-37).
Read the retention section, OD-21, and D-26's deferral.

Stop until OD-21 is an SD entry. Implement local deletion of terminal jobs and their draft slides as that entry specifies. Do not delete the accepted folder. Define Đầu ra for a missing job row the way the entry says. Show the on-this-computer retention sentence in Cài đặt, the queue, the job, and Đầu ra. No timed purge. Test: accepted folder remains after the job row is deleted.
```

## Coding plan

1. Record OD-21, including lesson-linked commands.
2. Add the delete operation on the preload allow-list.
3. Update the four surfaces with the retention sentence.
4. Test the accepted folder and a draft-only terminal job.
