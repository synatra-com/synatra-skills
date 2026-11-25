# Synatra UI setup paths

Where an admin configures things that have no assistant API. All paths are relative to
the workspace, e.g. `https://go.synatra.app/workspace/<tenantId>/settings/email`.
Settings sidebar groups: **My Settings**, **People**, **Connections**,
**Revenue & Delivery**, **Data & Admin**, **Billing & Plans**.

Verified against `apps/web/src/experiences/synatra` on 2026-09-29. If a path 404s,
open Settings and use its search rather than guessing.

Rows marked **API** can also be changed by the agent through
`synatra-workspace-settings` (or the skill named); prefer that during onboarding and use
the path to show the admin where the result lives.

| Step | Where in the UI | URL path |
| --- | --- | --- |
| Workspace name (**API**) | Data & Admin → General → Workspace | `settings/general/workspace` |
| Currency, locale, timezone, country (**API**) | Data & Admin → General → Regional | `settings/general/regional` |
| Fonts, appearance | Data & Admin → General → Appearance | `settings/general/appearance` |
| Logo, favicon (brand kit) (**API**) | General → Appearance → Brand kit link | `settings/brand` |
| Invite users, pending invites | People → Users → **Invite User** (role preset chosen in the dialog) | `settings/team-members` |
| Per-user permissions | People → Users → open a user → Permissions | `settings/team-members` |
| Teams (**API**) | People → Teams | `settings/teams` |
| Team experiences (**API**) | People → Experiences | `settings/team-experiences` |
| Territories (**API**) | Revenue & Delivery → Territories | `settings/territories` |
| Job titles, departments, line managers | People → Directory | `settings/people/directory` |
| Rates, working hours (**API**) | People → Rates / Working hours | `settings/people/rates`, `settings/people/working-hours` |
| Employment records (HR grant only) | People → Employment | `settings/people/employment` |
| Connect a mailbox (Microsoft 365, Google, IMAP) | Connections → Email → **Connect mailbox** | `settings/email` |
| Mailbox placement and sharing grants | Connections → Email → open mailbox → Sharing | `settings/email/<mailboxId>` |
| Workspace email defaults (privacy, filing) | Connections → Email → defaults | `settings/email/defaults` |
| Email signatures (**API**) | Connections → Email → Signatures tab | `settings/email?tab=signatures` |
| Mail categories (**API**, `synatra-email`) | Connections → Mail categories | `settings/mail-categories` |
| Connect calendar | Open a mailbox → Calendar settings | `settings/calendar` |
| Integrations (Xero, QuickBooks, WhatsApp, read.ai, Plaud, …) | Connections → Integrations → Browse → Connect | `settings/integrations` |
| Tax profiles and the default sales tax (**API**) | Data & Admin → General → Regional → Sales tax | `settings/general/regional` |
| Map provider tax codes to tax profiles | Connections → Integrations → Tax mappings tab | `settings/integrations` |
| Microsoft Teams | My Settings → Microsoft Teams | `settings/microsoft-teams` |
| AI assistants (connect Claude/ChatGPT/Codex) | Connections → AI assistants | `settings/ai-assistants` |
| Pipelines and stages (**API**, `synatra-pipelines`) | Data & Admin → Objects → pick object → Pipelines | `settings/objects/<objectType>` |
| Custom fields (**API**) | Data & Admin → Objects → pick object → Fields | `settings/objects/<objectType>` |
| Record numbering (**API**) | Data & Admin → Objects → pick object → Overview | `settings/objects/<objectType>` |
| Record page layout and create forms (**API**) | Data & Admin → Objects → pick object → form surfaces | `settings/objects/<objectType>` |
| Saved list views (**API**) | The object's list page → views menu | e.g. `deals` |
| Lead conversion mapping (**API**) | Data & Admin → Objects → Lead | `settings/objects/lead` |
| CSV import / export | Data & Admin → Import & Export | `settings/import-export` |
| Invoice settings (**API**: sending switch only; mailbox and send-as in the app) | Direct URL | `settings/invoices` |
| Quote settings | Direct URL | `settings/quotes` |
| Inbox SLA (**API**) | Revenue & Delivery → Inbox SLA | `settings/inbox-sla` |
| Personal notifications | My Settings → Notifications | `settings/profile/notifications` |
| Personal AI assistant | My Settings → AI Assistant | `settings/profile/ai-assistant` |
| Social accounts | Social Media → Accounts | `social-media/accounts` |

Not available in the UI today (don't send the admin looking for them): workspace-wide
tax rate tables, date/number format overrides (locale drives them), quote/invoice
template designer, dedicated HubSpot import page, roles/permissions admin page (roles
are per user).
