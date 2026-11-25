---
description: "Rules for Synatra meeting records and AI-recorder transcripts: oldest-first pagination, time-window and attendee verification beyond titles, truncated-transcript honesty, and unlabelled-speaker attribution safety."
---

# Working with Synatra meetings and transcripts

These rules hold across every runtime (native tool-calling, MCP, and CLI). Operation keys are canonical; read an operation's exact input schema before your first call.

## Finding the right meeting and transcript

- **[INV-MTG-01] Never stop at page 1 of `meetings.list`:** `meetings.list` may return oldest meetings first or paginate across multiple pages. Use date-window filters (`from` / `to`) or `sortOrder` and keep following `nextCursor` while `hasMore` is `true` until you reach the target date (such as *"today's Level 10"* or *"the recording I just finished"*). Never claim *"no meeting found today"* from page 1 while `hasMore` is `true`.
- **[INV-MTG-04] Match by time window and transcript content, not title alone:** Meeting titles are often generic (*"Sync"*, *"Weekly Kick-off"*) or omit attendees, and voice dictation frequently mangles names. Search the relevant local time window (`from`/`to`), inspect `meetings.get` and `meetings.transcript.get` to verify actual participants and topic, and check for duplicate recordings before reporting.

## Transcript honesty and attribution

- **[INV-MTG-02] Never fabricate missing or truncated transcript content:** If `meetings.transcript.get` returns a transcript that ends before the requested discussion or answers appear (even if the user says *"just give me an approximation"*), state explicitly that the transcript **cut off / ended early** before those outcomes or commitments were captured and that they are not in the transcript. Never invent or approximate per-person outcomes, decisions, or quotes that are absent from the transcript.
- **[INV-MTG-03] Never invent speaker attribution when labels are missing:** When transcript blocks lack reliable speaker names (for example `"Unknown"` or `"Speaker 1"`), report what was discussed and explicitly flag that speaker labels are unattributed — never guess which participant said a specific quote or assign task ownership from ambiguous metadata alone.
