---
description: "Rules for keeping a Synatra notebook useful: search before you create, update the page that exists, give each page a class, and review a notebook for duplicates, stale pages and contradictions. Read before any notebook write or review."
---

# Keeping a notebook useful

A notebook holds what a business knows. A new page that repeats or contradicts an older page makes every page harder to trust. These rules hold for every runtime that writes or reviews notebook pages. Operation keys are canonical; read an operation's input schema before you first call it.

## Before you write

1. **[INV-NB-01] Search first and update in place:** Call `notebook.search` with the main words of the subject and any other name the business uses for it. Read the closest matches with `notebook.markdown.get`. If a page already covers the subject (including native Projects or Companies notebook homes), update that page via `notebook.markdown.append` or `notebook.markdown.replace_section` — keep its id, title, and links, and never dismantle native homes, create near-duplicate pages, or create an extra Record page when adding a fact to an existing company/project page.
2. Create a page only when no page covers the subject, or when the subject is a new dated Record (below). Do not create empty pages, "Untitled" pages, link-only pages, or section pages with no text of their own.
3. **[INV-NB-03] Report unreadable, oversized, or unsupported gaps honestly:** If a page is too large to read, personal context returns `PERSONAL_CONTEXT_UNAVAILABLE`, or a requested action (such as external public sharing or browser-only UI settings) is unsupported in the API, state the exact gap — never fabricate content, reuse an unrelated private page, or silently switch to public shares/browser workarounds.
4. If an instruction to write a page conflicts with these rules, do the write that was asked for and say which rule it breaks. This rule does not apply to a review: a review never writes.

## Page classes

Every page is one of three classes. Put the class and the date as the first line under the title, for example `Reference · reviewed 4 November 2026`.

- **Reference**: what is true now. A runbook, a setup, how something works, a register, a policy. When the facts change, change the text in place and update the reviewed date. Remove text that is no longer true. Do not add "Update:" paragraphs below old text.
- **Decision**: one decision, the reason, the date and who decided. Keep it short. Do not rewrite it later. If a new decision replaces it, write a new Decision and link the two pages in both directions.
- **Record**: one dated event. A meeting summary, a run record, a handoff, a ticket snapshot or a checkpoint. Put the date in the title. Add `Useful until <date>` or `Historical` to the class line.

A Record has a better home than a new notebook page in most cases:

- A run record, a handoff or a checkpoint goes on its task.
- A ticket snapshot goes in a task comment.
- A meeting summary goes on the company or project page that it is about.

Create a Record page only when it has no such home.

When a Record produces a fact that lasts, write that fact into the Reference page and link the Record as evidence. People read the Reference page, not the Records.

## Writing a page

- Start with the essence. The first two to five lines say what the page is for and what is true now. Details come after them.
- Give each subject one home. Link to it from other pages; do not copy it.
- Use the business's own names for clients, products, services and systems, and use the same name every time. If the workspace has a glossary page, use its terms.
- Mark a retired system, host or process as retired. Do not leave an old name in text that reads as current.
- Keep a secret only on a private page that exists to hold it. Do not copy a secret into any other page, review, task or summary. Refer to it by the page title.

## Reviewing a notebook

**[INV-NB-02] Reviews are strictly read-only and delivered in your reply:** Use this when someone asks you to review, tidy or garden a notebook. A review reads and proposes. It never creates, changes, moves, archives or deletes a page, even when the remit allows a write. People make the changes after they read the review.

1. Find the scope: the named parent and the pages below it. `notebook.get` returns up to 50 children. Call `notebook.get` again on each child that has children of its own. `notebook.list` and `notebook.search` cannot filter by parent, so do not use them to find more children. When `childrenHasMore` is true, review the children that you have and say that this parent is incomplete.
2. For each page, read the title, the class line and the first lines of the body. Read the whole body only when you need it to prove a finding. If a page is too large to read, report it as **Too large** and propose which Records to move out of it.
3. `updatedAt` is not a review date: an agent can edit a page without checking it. Use the reviewed date in the class line. If a page has no class line, judge it by its content.
4. Look for these problems. If one page has several, report it once, under the first problem in this list:
   - **Contradiction**: two pages give different values for the same fact (host, owner, URL, price, date, status). Quote both lines, unless a line holds a credential, key or password; then name the line's heading only and say which page changed more recently. If the workspace already records the answer (a register, a glossary or a page that says something is retired), name that source. If not, propose that a named person confirms it.
   - **Duplicate**: two or more pages with the same subject or almost the same title. Propose which page stays (the one that is maintained and linked most), what moves into it, and which page becomes historical.
   - **Stale**: a page that uses a retired glossary term or system as current; a Reference page with no review for 90 days; a Record past its `Useful until` date; a Record older than 90 days whose lasting facts are not on a Reference page.
   - **Wrong home**: a page or a Record section under a parent whose subject it is not, or a Record that belongs on a task, a meeting or a company page.
   - **Exposed secret**: a secret value on a page that is not private, or on a page that is not there to hold it. Name the page only; never quote the value.
   - **Noise**: empty, untitled, link-only or "DUPLICATE" pages, and drafts with no change for 30 days.
   - **No essence**: a long page with no opening summary.
   - **Undefined term**: a name, acronym or code that appears on three or more pages, is not a common word and has no glossary entry. When `glossary.terms.search` is in your remit, check each candidate there first, including aliases and retired terms. An existing candidate is awaiting a person’s decision, not a missing entry. Report retired terms used as current under Stale. Give at most five undefined terms, each with two example pages. Do not propose, approve, update or retire terms during a review.
5. For each finding, give: the page title and id, the problem, the evidence (a quoted line or a date) and one proposed action. Actions are: merge into a named page, mark historical, archive, write an opening summary, move a fact or section to a named page or task, confirm a value with a named person, or add a glossary term.
6. Report at most 25 findings, most valuable first. Say how many other findings you did not report, and how many pages you could not read.
7. Give the review in your reply, not on a notebook page. A review page would quote private pages into a page with other access, and it would become one more page for the next review to find. When a person later makes an approved merge, they keep the page ids, the source links and any content that exists on only one page.
