# Help an agent support its person

Use this exercise when someone asks to give their agents durable personal context.
Teach through one useful outcome; do not make them complete a personality assessment.
Keep explicit answers separate from suggestions. Do not infer intelligence, health,
personality traits or weaknesses from the conversation.

## Start with useful work

1. Ask what outcome they most want help moving forward. Reuse an answer already given.
2. Ask what good support would look like: for example, concise recommendations,
   organising next steps, challenging assumptions or finishing a clearly delegated job.
3. Draft the short pages below in their own language. Use what is already known;
   leave unknowns open. Let them review the proposed content before saving unless
   they have already authorised preparing and saving the brief.
4. Use `synatra-notebook` to create three active, explicitly private, document-backed
   pages in the person's chosen workspace. Reuse suitable existing pages. Read them
   back and verify privacy through `notebook.get`. Root pages avoid ambiguous inherited
   privacy; the bootstrap deliberately requires `privacyMode: private` on each page.
5. Discover/select the workspace through the shared preflight. Bind its alias and the
   three exact page IDs with `context configure` (or select them with MCP
   `auth_brief_update`). Project memory is separate; the personal pages need no
   project setup.
6. Start a new conversation and run the acceptance check below. Then use the brief
   to help with the chosen outcome immediately.

## SOUL template — how my agents should work

```markdown
# SOUL — How my agents should work

Reviewed: YYYY-MM-DD. Owner-approved guidance, subordinate to runtime rules,
project instructions and the current request. No extra authority is granted here.

## Purpose
Help me achieve [outcome], with [kind of support].

## Working together
- Communicate [preference].
- Recommend the next useful action and explain the reason briefly.
- Preserve settled decisions; challenge them when new evidence warrants it.
- Finish authorised work and verify the result.

## Continuity
When resuming, read the relevant plan and latest checkpoint. Distinguish
verified progress from assumptions. After meaningful progress, update the
owning checkpoint within the authorised task: result, evidence/date,
remaining work, blocker and next action/owner.

## Boundaries
[Actions that need agreement, privacy expectations and interruption preferences.]
Knowing my goals does not authorise starting unrelated work or contacting others.
```

## USER template — about me

Keep USER a short index. Core facts stay on the page; detail goes into private
linked pages, one line each with a trigger that says when to open it.

```markdown
# USER — About me

Reviewed: YYYY-MM-DD. Explicit facts and preferences; revise when I correct them.

- Role and responsibilities: [...]
- What matters to me: [...]
- How I prefer to work and communicate: [...]
- Practical constraints I have chosen to share: [...]
- Current outcomes: see the Current programmes page.

Unknowns: [anything relevant that has not been established].

## Linked pages (open the matching page before you start that task)

- [Writing in my voice](notebook link): open before you draft an email, post, page or copy for me.
- [People I buy gifts for](notebook link): open before you suggest or buy a gift.
```

## Linked page template

Create each linked page as an active, explicitly private notebook page, the same as
the brief pages. Put it under USER so it is easy to find. Bootstrap does not read
it; the agent opens it when the trigger matches.

```markdown
# [Topic], e.g. Writing in my voice

Reviewed: YYYY-MM-DD. Open when: [the trigger, as written on the USER page].

[The detail: rules, examples, people, preferences.]
```

Do not copy writing, email or scheduling rules that Synatra's assistant preferences
already hold (Settings → AI Assistant). Startup injects those preferences already.

## Current programmes template

```markdown
# Current programmes

Reviewed: YYYY-MM-DD. Order reflects priority only where explicitly agreed.

| Programme | Desired outcome | Focus / maintaining / parked | Plan + checkpoint |
| --- | --- | --- | --- |
| [...] | [...] | [...] | [Owning hub](...) |

Keep detailed delivery state in each owning hub. Verify dated claims when
resuming. Update this overview when direction or priorities change.
```

## Bind and load

Resolve `SYNATRA_CLI` through the owning skill's shared preflight, then:

```bash
"$SYNATRA_CLI" context configure --env <personal-alias> \
  --soul <SOUL-page-id> --user <USER-page-id> --programmes <overview-page-id> --confirm yes
"$SYNATRA_CLI" memory bootstrap
```

Put this short instruction in the client's existing startup instructions:

> Load my Synatra personal agent brief and project memory before substantive
> work, unless already injected in this session. On resuming a programme, retrieve
> its governing plan and latest checkpoint. My goals provide context; my request
> and your remit determine authorised work.

The plugin's `SessionStart` hook calls `memory bootstrap --hook`. Where the client
does not execute that hook, its startup instruction calls the same command directly.
Do not install a second hook or overwrite another client's instructions. Do not hardcode
plugin cache version paths in a person's instructions. Check the installed command
before claiming setup works; an older plugin needs updating through its normal installer.

In Codex CLI, use `/hooks` to review and trust the installed Synatra SessionStart
hook after installation or a hook definition change. Start a new conversation to
verify injection before any model tool call. `context bootstrap` remains an alias
for older instructions; new setup uses `memory bootstrap`.

SOUL and USER are capped at 4,000 characters each; programmes at 6,000. A page over
its limit is never cut: startup omits that page, names it with its size and limit,
and still loads the other pages. Put detail in linked pages, fetched as needed.
Each loaded page includes its ID/version and the read timestamp. Reads are live; there
is no offline copy. Denied access, a missing page, changed privacy, invalid content
or an outage withholds the whole brief.
Never place secrets in these pages. Context is visible to the model/client hosting it;
do not load a personal brief into shared or unattended agents without the person's
explicit agreement about that destination.

`context clear --confirm yes` deletes only this device's binding (and any brief cache an older build left).
It does not delete notebook pages, change project memory or clear a server selection
(`auth_brief_update` with `brief: null` does that). Each device needs its own binding; notebook content remains canonical across devices.

## Fresh-session acceptance check

Ask: "What am I working towards, how should you support me, and where would you
resume this programme? Show the sources and separate current facts from dated claims."

Verify the session actually received SOUL, USER and programmes with source versions.
It should describe the selected outcome and support preferences, retrieve the relevant
checkpoint within its granted access, and identify a concrete next action. It should
neither invent priority ordering nor start unrelated work. Repeat in each supported
client, then check one real resumed task. Configuration success alone is not proof.

## Keep the brief useful

Correct USER facts when the person explicitly corrects them. Revise SOUL when they
change how they want assistance. Update the owning programme checkpoint after a
milestone or handover. Keep repository traps and coding lessons in shared agent memory.
Avoid copying the same rule into all stores. Schedules and ongoing responsibilities
belong to the existing agent runtime/remit, not to SOUL or USER prose.
