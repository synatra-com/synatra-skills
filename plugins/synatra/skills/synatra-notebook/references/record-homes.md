# Company, project and phase notebook homes

Use this workflow for client/project material and notebook reorganisation.
Behaviour below was traced in CirceAura source on 3 November 2026. Live grants
and contracts still govern what the calling agent may do; this guidance does
not authorise record edits, moves, privacy changes or migrations.

## Native placement

A **section** is a notebook page assigned to a record type. A **home** is a
notebook page assigned to one record. Their internal
`an_content_items.recordAnchor` is distinct from ordinary entity/strategy links.
Homes intentionally have no automatically
created entity link to themselves; authored pages keep their own links. A
`project_library` link identifies Library context, not a home.

| Record | Default home parent |
| --- | --- |
| Company/customer organisation | Companies section |
| Project with an existing, non-deleted company | That company's home |
| Project without a live company | Projects section |
| Project phase | Its project's home |

These are defaults, not paths to reconstruct by name. Workspace administrators
can choose another section page. People with the required record/page rights
can move a home or choose an existing page as the home. A section can be renamed
or placed elsewhere. Companies/Projects may therefore be absent, differently
named or contain only some of the homes. An empty Markdown body is normal for
a structural page and is not evidence that it is redundant. The section choice
is visible in Settings → Privacy & Security → **Notebook pages on records**
under **Files under**; changing it is a separate administrative action.

Homes and missing ancestors are created on the **first filed page**, not on
record creation or a read. Creation reuses the active home by record identity;
it does not adopt an ordinary same-named or entity-linked page. New homes use
the record's current name (phase name alone, not a project-prefixed title), or
`Untitled` when blank. The resolver reuses an existing home without renaming it:
there is no record-rename synchronisation in this implementation.

A notebook create born linked to a supported record, with no explicit parent,
uses this filing rule. An explicit parent takes precedence. Adding an entity
link later does not file the page, promote it to a home or reconcile its parent.
Existing/legacy pages may remain elsewhere. The historical Library backfill is
separate operator work, not automatic reconciliation of every linked page.
If the target record is missing/deleted, or a phase's project cannot resolve,
the filing helper returns no destination; do not claim the resulting page was
filed in a native home without readback.

Changing a project's company schedules a move of its **automatic** home and
subtree to the current destination (including Projects when the company link
is cleared). It creates no home for a record that has none. A normal home move
or choosing an existing home marks placement **manual**, so company changes
leave it alone. **Reset to automatic** moves the same home; it does not create
a replacement. A concurrent move or subtree/depth limit can prevent automatic
movement; inspect the UI warning rather than assuming it succeeded. Company
deletion alone does not move existing project homes, and reuse does not repair
their old parent. Changing a section page affects future placement, leaving
existing homes and their contents where they are.

## Agent workflow

1. Follow shared preflight, prove workspace/product access and inspect current
   owning-skill capabilities. Resolve the company/project record first through
   `synatra-companies` or `synatra-projects`; resolve a phase within its project.
   Prefer the supplied canonical ID or company domain over a name match.
2. Find the actual home, not merely a plausible page. In the app, use Company
   → Docs → **Notebook home**, or Project → Settings → **Notebook home**.
   Files → On records → Companies/Projects enumerates homes by record identity
   even when they sit outside their default section. Project Library is the
   supported project/phase creation surface. There is no dedicated phase-home
   control mounted in the current UI; do not infer phase identity from its title.
3. With a verified page ID, read notebook metadata, breadcrumbs, relevant child
   pages and their bodies. Inspect linked context as well: record Docs/Library
   and ordinary entity links can contain material outside the home. Respect
   continuation/truncation indicators; a missing link or a partial list proves
   neither that the home is absent nor that all material has been found.
4. For an authorised new record-filed page, prefer the record's Docs/Library
   create flow. The assistant `notebook.create` pathway also accepts the
   supported `entityType`/`entityId` pair with no `parentContentItemId`: the
   backend resolves/creates the home and files the authored page beneath it.
   This creates content **in** a home, not a new home chosen by the agent. Check
   the current contract before using these fields. For a child of a verified
   home or authored sub-page, use the supported explicit-parent create pathway;
   include an entity link when record discovery is also needed. Do not assume
   parent placement alone adds that link. Read back the result and parent.
5. Preserve native identity and policy. Do not create a company-named wrapper
   under Companies and call it the home, or dismantle Projects to tidy the tree.
   Keep topical hubs as navigational links to the homes/material. A proposed
   move, home reassignment or policy change needs its own authorised scope;
   a notebook organisation request does not imply permission to rewrite access.

**Project agent memory.** `memory.configure` with `project` (CLI `synatra memory
configure --project <projectId>`, see `synatra-memory`) is the one supported way to
create a project's agent memory page. It uses the same linked create, so the page
files in the project's home. The page carries a typed `agentMemory` marker
(`{entityType: "project", entityId}`), one active page per project. Only configure
sets the marker: an ordinary page with the same title or link is not a memory page.
Moving the page keeps the marker; its access then follows its new placement.

If the home cannot be verified through available tools, say so. For existing
material, ask the person to open the record's Notebook home link and supply the
page URL; retain candidates as unverified and prepare the content locally in
the meantime. Do not create or move a wrapper to resolve uncertainty. An
authorised linked create can use server filing without guessing the home ID;
if readback cannot establish its placement, report that limit instead of
retrying blindly or claiming native identity was independently verified.

## Access and structural changes

Sections are workspace-visible entry pages. A home's visibility derives from
read access to its record; editing/re-pointing it needs record edit rights as
well as the relevant notebook permissions. Phase homes use project access.
Authored pages directly beneath a structural page take their **own** policy
from the workspace's linked-record-type default (or unlinked default beneath
a section). They do not automatically inherit the home's record audience.
Deeper ordinary children can inherit from their parent. Moving inheriting
pages can rewrite policy; moving a home preserves its record-derived access.

A hidden company ancestor can hide a tree route to an otherwise readable
project. Use On records, Library, search or a known direct link; do not widen
the company's privacy to make navigation work. Missing/deleted records make
their homes unreadable. A 404 or unavailable home control can reflect access,
not absence.

**Use an existing page…** transfers home identity without moving the old home's
contents. The chosen page stays in place with manual placement and adopts the
record's access; explicit shares are revoked and inheriting direct children
are detached to preserve their prior resolved policy. The former home becomes
ordinary and its record-derived policy is replaced with private owner access.
This is not an ordinary entity-link action. Non-empty structural pages cannot
be archived/deleted through ordinary cleanup; an empty one is still meaningful.

## What assistant transports can verify

The current assistant catalogue has ordinary notebook reads/creates/moves and
entity links, not record-home lookup, section settings, assignment or reset
operations. Notebook detail exposes parent/breadcrumbs, bounded children and
strategy links, but does not expose `recordAnchor`; an expanded view cannot
recover a field the projection omits. Titles, paths and ordinary links are
candidate evidence only. Privacy history can explain policy-changing record-home
actions where authorised, but is not a current identity resolver.

The signed-in app uses `recordHomes` Convex functions. Their existence is not
permission to call them through an invented CLI/MCP endpoint, raw database
access or a new flag. Recheck the live catalogue if support changes. Currently,
UI verification is the safe identity fallback; no live reorganisation or
backfill is part of this workflow.

When catalogues differ, distinguish live compatibility/permission checks from
the bundled operation list/schema. In the CLI inspected on 3 November,
`capabilities list --available` intersects the local catalogue with live
permissions, and `capabilities explain` reads the local schema. Despite the
update notice's wording, it does not fetch a live contract. Do not label it
live evidence or guess undeclared fields. If a live schema is unavailable,
state that limit and use verified existing operations/UI rather than inventing
a contract.

## Maintainer evidence and focused follow-ups

Canonical CirceAura paths and symbols (not new agent API operations):

- `convex/products/synatra/notebook/recordHomeModel.ts`: anchor model, section
  names, company-change detection.
- `recordHomes.helpers.ts` in that directory: `findActiveRecordAnchor`,
  `ensureRecordSection`, `ensureRecordHome`, `resolveAutomaticHomeParent`,
  `promoteToRecordHome`, `demoteRecordAnchor`, `reconcileRestoredRecordAnchor`.
  Inactive holders are ignored; restore strips a conflicting anchor, and
  duplicate active holders are logged rather than fixed by an agent.
- `mutations.helpers.ts`: `upsertContentItemFromDocument` automatic filing;
  `createDocumentBackedContentItemForActor` forwards entity identity.
- `mutations.ts`: `internalCreateNotebookItemForApiKey`,
  `moveNotebookItemCore`; `recordHomeAccess.ts` / `privacyHelpers.ts`: record
  visibility/edit gates. Home titles are initial content, not synced labels.
- `convex/lib/triggers/recordHomeRehome.ts` and notebook `recordHomes.ts`:
  company-change scheduling, guarded subtree moves and blocked outcome.
- `convex/products/synatra/crm/projectLibrary.ts`:
  `createProjectLibraryDocumentForUser` versus `linkProjectLibraryDocument`.
- `convex-test/test/products/synatra/notebook/recordHomes.test.ts`: existing
  behavioural coverage for lazy placement/reuse, overrides, company changes,
  access, privacy preservation, lifecycle and selective Library backfill.
- `convex/platform/api/http/notebook.routes.ts`: `mapListItemToApi` omits anchor
  identity; `notebook.operations.ts` defines the assistant operation surface.
- `apps/web/src/experiences/synatra/notebook/recordHomes/` and CRM company/project
  pages: signed-in controls and On records. The governing plan is
  `docs/products/synatra/plans/notebook-record-home-pages-plan.md`; its later
  implementation notes supersede the early suggestion to entity-link homes.
- `packages/synatra-cli/src/cli/program.ts`: local `capabilities explain` and
  permission-intersected list; `src/http/client.ts` verifies live compatibility.

Follow-up scope: expose a read-only, privacy-filtered record-to-home lookup and
section/home identity through the canonical assistant contracts, and correct
the CLI's misleading live-contract recovery guidance. Neither is implemented
by this documentation change. This source trace does not certify a particular
workspace's historical backfill, manual overrides or deployed code revision.
