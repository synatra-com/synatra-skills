# Usage signals by function

The checks `synatra-audit` runs, grouped the way a business works. Each row names
the read, the sign of real use, and the telltale sign that a feature was never
adopted or has been dropped. Use the owning skill for each read, and its paging rules.

## Reading cheaply

- **Counts, not lists.** Most list reads return `totalCount`. Ask for `limit: 1` with
  a filter (one `lifecycleStageId`, one `ownerId`, `overdueOnly`, a `status`) to
  count without loading records.
- **Recency from the sort.** Where a read takes `sortBy: "updatedAt"` (contacts,
  companies, leads, projects, tasks), the first item of a descending sort is the
  last time anyone touched that object. Page descending until `updatedAt` passes
  the cut-off to count recent activity; the rest of `totalCount` is stale.
- **Compare two windows.** Count activity in the last 30 days and in the 30 days
  before. That separates *in use*, *fading* and *never used*.
- Record the coverage of anything sampled ("first 500 of 1,240").
- **Current state, not history.** Stage reads show where records are now. A stage
  with no records today may have been used and emptied; report it as "currently
  empty", never "never used".

## How each area is rated

| Rating | Meaning |
| --- | --- |
| In use | Activity in the last 30 days, at a level that fits the business |
| Fading | Clear activity in the previous window, little or none now |
| Set up, not used | Configured (stages, forms, templates, sites exist) but no activity in either window |
| Not set up | Nothing configured, and the business said it needs it (or does the work elsewhere) |
| Can't verify | No read exists, the grant is missing, or the read only shows the caller's own data |
| Not relevant | The business doesn't do this (e.g. no campaigns for a referral-only firm) |

Use "not relevant" when the onboarding plan or the user says so; never assume it.
Data hygiene problems inside an area that is in use are findings, not a lower rating.

## Marketing

| Signal | Read | In use looks like | Telltale signs it isn't |
| --- | --- | --- | --- |
| Lead capture | `forms.list`, `forms.responses.list` | Published forms with responses in the period | Published forms with no responses (not on the site, or broken); only drafts |
| Lead flow | `leads.list` | New leads in both windows, with `source` and owner set | No new leads; most leads have no `source`, so channels can't be compared |
| Lead follow-up | `leads.list` by stage and owner | Leads move out of the first stage; few unowned | Leads piling up in the first stage after 14 days; unowned leads |
| Lead conversion | `leads.list` (`contactId`) | Qualified leads link to a contact | Leads never converted, or contacts created by hand beside them |
| Email campaigns | `campaigns.list` | Campaigns sent (`sentCount`) in the period; low `failedCount` | Only drafts or templates; last send months ago; high failure counts |
| Website | `cms.sites.list` | Recent `productionContentChangedAt` / production release | Site exists with no production release, or content untouched for months |
| Social and brand assets | `social.assets.list` | Assets with `usageCount` above zero, added recently | Library empty, or nothing used |

Segments can only be read one at a time (`segments.listMembers`); check a segment
only if the plan names it.

## Sales

| Signal | Read | In use looks like | Telltale signs it isn't |
| --- | --- | --- | --- |
| Deal pipeline | `lifecycle.pipelines.list`, `deals.list` | Open deals updated in the last 30 days, spread across stages | All deals in one stage; nothing updated in 30 days; open deals with past close dates |
| Deal hygiene | `deals.list` | Owner, amount and close date on open deals; reasons on closed deals | Unowned deals, no amounts (the forecast is empty), lost with no `lostReason` |
| Contact lifecycle | `contacts.list` by `lifecycleStageId` | Contacts spread across stages that match how the business sells | Nearly everyone in the default/first stage; contacts with no stage; records piling up just before an empty stage |
| Company lifecycle | `companies.list` by `lifecycleStageId`, cross-checked with won deals | Companies with won deals sit in a customer stage | Customers (won deals) still in a prospect stage; companies with no stage; middle stages empty while earlier ones fill up |
| Record ownership | `contacts.list`, `companies.list` by `ownerId` | Most active records owned | Large unowned share; one person owns everything (ownership not really used) |
| Stale relationships | `contacts.list`, `companies.list` sorted by `updatedAt` | Customer-stage records touched recently | Customer-stage companies untouched for 90+ days (no one is managing the account) |
| Activity logging | `calls.list`, `meetings.list` | Calls and meetings linked to deals and companies | No calls logged at all; meetings with no `dealId`/`companyId` |
| Quoting | `quotes.list`; `deals.line_items.list` on a sample of won deals | Quotes sent and accepted recently; won deals carry line items from the catalogue | No recent quotes, and won deals with an amount but no line items (quotes done outside Synatra) |

`quotes.list` covers quotes made in Synatra. Label the deal line items as a sample.

## Operations

| Signal | Read | In use looks like | Telltale signs it isn't |
| --- | --- | --- | --- |
| Projects | `projects.list` | Active projects with owners, stages moving, end dates set | Projects with past `targetEndDate` and no `actualEndDate`; all in one stage; none created since onboarding |
| Won deal → delivery | `deals.list` (won) vs `projects.list` (`dealId`) | Won deals that need delivery have a project | Won deals with no project when the business delivers projects |
| Tasks | `tasks.list` | Tasks created and closed in both windows | Overdue pile growing; tasks with no owner; nothing closed recently |
| Team adoption | `directory.users.list` | Active members match the team | Pending invites; members who never appear as owners of anything |
| Shared reporting | `reports.list`, `dashboards.list` | Shared reports updated or on a cadence | Only preset reports; no shared or executive-dashboard reports |
| Caller's channels | `emails.list`, `calendar.events.list`, `briefing.schedule.get`, `attention.briefing.get` | Recent inbox mail, upcoming events, delivered briefings | Connected but no recent mail; briefing scheduled but no delivered runs |
| Caller's time | `time_entries.list` (at most 62 days) | Entries on most working days, linked to projects | Gaps of whole weeks; time never linked to a project or task |

The last two rows are the **caller's own** data only. Team time is visible per project
through `time_entries.project.list` only with team-wide time visibility.

## Finance

| Signal | Read | In use looks like | Telltale signs it isn't |
| --- | --- | --- | --- |
| Won deal → order | `deals.list` (won) vs `orders.list` (`dealId`) | Won deals turn into orders | Won deals in the period with no order (billing happens elsewhere) |
| Invoicing | `invoices.list` | Invoices raised in both windows, paid dates recorded | No invoices since onboarding; `paidDate` never set |
| Overdue money | `invoices.list` with `overdueOnly` | Overdue amount small and recent | Overdue invoices months old with nobody chasing them |
| Budgets and retainers | `budgets.list`, `budgets.consumption_warnings.list` | Active budgets tracking use; warnings acted on | Budgets over 100% still open; retainers with no current period |
| Product catalogue | `products.list` | Products with prices, used on deals and orders | Catalogue empty or unused while deals carry amounts |

Never show rates, costs or margins beyond what the read returns to this caller, and
never total revenue across currencies.
