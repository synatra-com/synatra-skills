---
name: synatra-onboarding
description: "Set up a Synatra workspace for a company: interview the admin about how they sell and work, audit what the workspace already has, then configure pipelines, custom fields, record layouts and list views, teams and team experiences, regional settings and brand kit, finance and inbox settings, products, mail routing and forms through the owning Synatra skills, and walk the admin through the steps that stay human (inviting users and roles, connecting mailboxes and calendars, mailbox sharing, integrations, imports). Use when someone says 'onboard us to Synatra', 'set up our portal/workspace', 'get Synatra ready for <company>', or asks which Synatra settings a new company should configure."
---

# Synatra Onboarding

A guided setup for a new (or half-configured) Synatra workspace. This skill owns no
API operations: it decides *what* a company needs and in what order, then hands each
change to the skill that owns it. The goal is a workspace the team can use on day one,
not every setting touched.

## Setup

Run the shared preflight in `../shared/synatra-preflight.md` (repository layout) or
`../.shared/synatra-preflight.md` (installed plugin layout); it resolves `SYNATRA_CLI`
(or points you at the `synatra_*` MCP tools). Select the target workspace explicitly and
set `SYNATRA_WORKSPACE`. Follow `synatra-task-state.md` beside the preflight for every
write.

Then check what this credential can do before promising anything:

```bash
"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --json
```

Setup writes need an admin's credential with the configuration, pipeline, team,
workspace, brand, email, product and form write grants. If a grant is missing, keep
going with the read-only audit and hand those steps to the admin in the UI rather than
stopping.

## Composed skills

| Area | Owning skill |
| --- | --- |
| Pipelines and stages (deal, lead, contact, company, task, project) | `synatra-pipelines` |
| Custom fields, object labels and numbering, record layouts, list views, workspace teams, team experiences, regional settings, brand kits, tax/invoice/territory/rate/work-calendar settings, inbox SLA, email signatures | `synatra-workspace-settings` |
| Mailboxes (read), mail categories, domain rules, routing policies | `synatra-email` |
| Calendar connection check | `synatra-calendar` |
| Workspace members (read) | `synatra-directory` |
| Product catalogue and product custom fields | `synatra-products` |
| Lead-capture and intake forms | `synatra-forms` |
| Project types (read) and phases on named projects | `synatra-projects` |
| Onboarding plan and progress page | `synatra-notebook` |
| Operation and permission facts | `synatra-capabilities` |

Load the owning skill before its first write and use its operations and safety rules;
do not reconstruct requests from memory.

## Workflow

### 1. Audit what already exists

New workspaces are **already seeded** with default pipelines for every object type
during the workspace setup wizard (name, country, timezone, currency, business type).
Onboarding adapts those; it never creates a second "Sales" pipeline beside the seeded
one. Read, in parallel where possible:

- `lifecycle.pipelines.list` for `deal`, `lead`, `contact`, `company`, `task`, `project`
- `emails.mailboxes.list`, `emails.mailOrganisation.categories.list`,
  `emails.mailOrganisation.domainRules.list`, `emails.routingPolicies.list`
- `calendar.targets.list`
- `directory.users.list`
- `products.list`, `forms.list`, `projects.types.get`
- `workspace.settings.get`, `brand_kits.list`, `workspace_teams.list`,
  `custom_fields.list`, `object_settings.get` and `list_views.list` per object,
  `form_layouts.list`, `tax_profiles.list`, `inbox_sla.get`

Summarise it as a short "you have / you're missing" list. Record counts of existing
deals/leads per stage only if you plan to change those stages.

### 2. Interview the admin

Ask only what changes the configuration, a few questions at a time. Skip anything the
audit already answered.

1. **What do you sell, to whom?** Services, products, subscriptions, projects; B2B or B2C;
   typical deal size and length.
2. **How does a sale progress?** The real steps from first contact to paid, including
   where deals are lost. Their words become stage names.
3. **Where do leads come from?** Website forms, inbound email, referrals, events,
   outbound. Is there qualification before a lead becomes a contact/deal?
4. **Do you track the relationship itself?** e.g. prospect → customer → churned on
   companies or contacts, separate from deals.
5. **Team.** Who sells, who delivers, who administers; which teams they work in, and
   what each team should see first (landing page, hidden areas). Named shared inboxes
   (sales@, info@, support@).
6. **Email and calendar provider.** Microsoft 365, Google Workspace, or IMAP.
7. **Money.** Currency, whether they quote/invoice from Synatra, accounting system
   (Xero, QuickBooks), and whether they have a product/service list.
8. **Delivery.** Do won deals turn into projects? What are their project phases?
9. **What else do you track?** Facts about contacts, companies and deals that aren't
   standard fields (e.g. contract renewal date, account tier, referral source) — these
   become custom fields; ask which should show on the record header and in list views.
10. **Response times.** Do they promise customers a reply time on shared inboxes?
11. **Existing data.** CRM or spreadsheets to import, and roughly how many records.

Use [references/pipeline-templates.md](references/pipeline-templates.md) as a starting
point, then rename to the company's own vocabulary.

### 3. Propose one plan and get one approval

Write the plan as a concrete diff against the audit, grouped by area:

- per pipeline: stages to rename / add / remove / reorder, deal stage probabilities, and
  which stages close as won or lost;
- custom fields (object, label, type, options) and where they show (record header,
  sidebar, create form, list views);
- teams, their members, and each team experience (landing page, hidden areas);
- regional settings and brand kit if the setup wizard left them wrong or empty;
- mail categories, domain rules and routing policies to add or change;
- tax profiles, territories, rates, work calendar and inbox SLA, only where the
  interview called for them;
- products to create;
- forms to create (as drafts);
- UI steps the admin must do themselves, in order.

Offer to save it as a notebook page ("Synatra onboarding — <Company>") via
`synatra-notebook` so the admin can tick it off later. Ask for approval once for the
whole batch; that approval covers the listed writes. Anything not on the list, or a
change to the list, needs a fresh yes.

### 4. Apply the API-writable changes

Order matters — later steps reference earlier IDs:

1. **Pipelines.** Rename seeded stages, create new ones (creation appends; it takes no
   position) and read them back, then delete obsolete ones (after the record check in
   Guardrails), and finally run one `reorder`. Each call is independent, so this order
   never leaves a pipeline without usable stages if a step fails. Reorder rejects
   anything but a complete permutation of the pipeline's active stages, so pass every
   remaining stage ID. Deal pipelines need at least one stage with `isClosed: true, isWon: true` and one with
   `isClosed: true, isWon: false`; set `probability` on open deal stages. Leave
   `transitionMode` as `open` unless the admin asked for enforced ordering.
2. **Workspace basics** (`synatra-workspace-settings`): regional settings (currency,
   locale, timezone, country — everything else formats from these), then the brand
   kit and its logo.
3. **Object model:** custom field groups, then custom fields, then built-in dropdown
   options, labels and numbering. Field keys are unique per object; read the list
   first and update rather than recreate.
4. **Record surfaces:** field placement on record pages and create forms, then shared
   list views for the columns the team scans daily. Setting a view as default clears
   the default on every view of that object, so do it once, deliberately.
5. **Teams and team experiences:** create teams, add members (active members only),
   then each experience. Navigation writes need the revision from
   `team_experiences.get`; a conflict means someone edited it — re-read.
6. **Products** and their custom fields, if they quote from a catalogue.
7. **Mail organisation.** Categories first, then domain rules and routing policies that
   use them. Routing needs connected mailboxes, so this may wait until the admin
   has connected them (step 5 of the workflow).
8. **Finance and inbox settings,** only if asked for: tax profiles, invoice sending
   switch, territories, user rates, work calendar, inbox SLA targets and business
   hours, and the admin's own email signature.
9. **Forms** as unpublished drafts, with CRM field mapping to the right object. Publish
   only if the admin explicitly asks.
10. **Delivery.** Delivery stages live on the seeded `project` pipeline (step 1).
   Project types are read-only over the API, and phases belong to individual
   projects, so only set phases for existing projects the admin names.

After each area, read it back (`list`/`get`) and report what is verified, not what was
sent.

### 5. Walk the admin through the UI-only steps

These stay human on purpose: they need the admin's own sign-in or OAuth consent,
email people, change who can see what, or need the mailbox owner's consent. Give exact
paths from [references/ui-setup-paths.md](references/ui-setup-paths.md), in this order:

1. **Invite users** and choose each person's role and permissions (teams themselves
   were set up in step 4; add invited people to them once they accept).
2. **Connect mailboxes** — each person connects their own; an admin connects shared
   inboxes. Then set each mailbox's placement and sharing grants.
3. **Connect calendars** from the mailbox detail page.
4. **Email signatures** for other people — each person sets their own, or the agent
   sets them when running with that person's credential.
5. **Integrations** — accounting, WhatsApp, meeting recorder, Microsoft Teams.
6. **Import** existing contacts, companies and deals by CSV.
7. **Quote settings and the invoice sending mailbox** if they bill from Synatra.
8. **AI assistant connection** so their own agents can use Synatra.

After the admin says a step is done, re-run the matching read (e.g.
`emails.mailboxes.list`, `calendar.targets.list`, `directory.users.list`) to confirm,
then continue any step that was waiting on it (usually mail routing).

### 6. Hand over

Finish with: what is configured and verified, what the admin still owes (from step 5),
and three first actions for the team (e.g. "log your open deals into the Sales
pipeline", "connect your mailbox", "check Attention each morning"). Update the notebook
plan page if one was created.

## Guardrails

- **Never duplicate seeded pipelines** or create a pipeline when renaming stages of an
  existing one would do.
- **Deleting a stage or pipeline that holds records is destructive.** Check for records
  first; if any exist, propose moving them or keeping the stage, and ask separately.
- **Email privacy:** a mailbox's visibility is binary — full or none. Never suggest
  making a personal mailbox visible to the whole workspace as a shortcut; shared inboxes
  are placed as shared, personal mailboxes are shared by explicit grant. Leave the
  decision with the admin and the mailbox owner.
- **No sending or publishing** during onboarding: no emails, campaigns, form publishes,
  CMS publishes, or invoices unless the admin asks for that specific action.
- **Workspace settings affect everyone.** Custom fields, layouts, default views and team
  experiences change what every member sees; keep to what the plan lists, and never
  delete a custom field that has data without a separate yes.
- **Don't hard-code a currency or locale** into product prices or stage names; take it
  from the workspace's regional settings.
- **Don't import data yourself** by creating hundreds of records through the API when
  CSV import exists; point the admin to Import & Export. Small seeding (a handful of
  key accounts they name) is fine through `synatra-companies` / `synatra-contacts`.
- **Keep it small.** A company with one sales motion needs one deal pipeline. Prefer
  fewer stages, categories and forms; they can add more once they use it.
