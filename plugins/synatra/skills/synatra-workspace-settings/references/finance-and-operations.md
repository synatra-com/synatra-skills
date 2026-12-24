# Finance and operations settings

Tax profiles, invoice and quote settings, territories, per-person rates and work
calendars. The live operation contracts give the exact operations and what each needs; this
page is only how to use them well.

## Before you change anything

- Read the current state first: list tax profiles, territories, a person's rates, or a
  calendar scope, and read invoice or quote settings. Change what exists rather than
  adding a near-duplicate.
- Most of these screens are for workspace admins. A refusal means this credential's
  user cannot manage that screen; say so plainly and do not retry with other values.
- Look up people with `synatra-directory` before naming them as a territory manager, a
  rate target or a calendar scope. Only active members of this workspace are accepted.

## Tax profiles

- A tax profile is a named sales rate (0–100 percent) of one kind: taxable,
  zero-rated, exempt or outside scope. Products, customers and line items refer to it.
- The upsert creates a profile when you omit `taxProfileId` and replaces the name,
  rate, kind and description of an existing one when you pass it. Send every field you
  want kept: an update is a full replacement of those four.
- Making a profile the default clears the previous default in the same change. Say
  which profile loses the default before you do it.
- Changing a rate affects new pricing, not documents already issued. Confirm with the
  admin before changing the rate of a profile that is in use.
- There is no delete: deactivate a profile (`isActive: false`) to stop it being
  offered.
- Accounting-integration tax mappings are not changed here; they are set up in the
  integration screens in the app.

## Invoice and quote settings

- You can read both, including which mailbox customer emails are sent from, workspace
  default terms text and links for quotes, sales orders and invoices, whether quote
  acceptance creates a draft order and draft invoice, and quote builder defaults
  (`coverLettersEnabled`, `defaultLetterTemplateContentItemId`, `defaultTermsSource`,
  `defaultTermsContentItemId`, and read-only `defaultTermsPdfAsset` metadata).
- You can update `sendingEnabled` and invoice/sales order default terms
  (`defaultTermsText`, `defaultTermsUrl`, `defaultOrderTermsText`,
  `defaultOrderTermsUrl`) via `invoice_settings.update`, and quote defaults
  (`defaultTermsText`, `defaultTermsUrl`, `createOrderOnAcceptance`,
  `coverLettersEnabled`, `defaultLetterTemplateContentItemId`, `defaultTermsSource`,
  `defaultTermsContentItemId`) via `quote_settings.update`. Omitted fields stay
  untouched; pass `null` to clear a nullable field. Links must be public HTTP/HTTPS
  URLs without credentials, and combined terms text + link per document type must stay
  within 50,000 characters.
- When setting `defaultLetterTemplateContentItemId`, reference an active `quote_letter`
  Notebook template (`notebook.templates.list` in `synatra-notebook`). When setting
  `defaultTermsSource` to `"notebook"`, also provide an active `quote_terms` template
  or active workspace Notebook page in `defaultTermsContentItemId`.
- Uploading or replacing the binary workspace default terms PDF stays in the web app
  (Settings -> Quotes). Once a PDF is uploaded there, `quote_settings.update` can
  select `defaultTermsSource: "pdf"`; selecting `"pdf"` when no PDF is uploaded fails
  validation.
- Defaults apply only to newly created quotes, sales orders and invoices; changing them
  never rewrites existing documents.
- Turning customer invoice email on sends nothing by itself, but once on, people can
  email invoices to customers; confirm the admin wants that.
- Choosing or changing the sending mailbox for invoices or quotes (and extra quote
  acceptance notification recipients) stays in the app (Settings, Invoices / Quotes):
  it decides whose mailbox customer mail goes out from. If the settings show no sender,
  tell the admin to pick one there.

## Territories

- A territory has a unique code, a name, an optional description, an active flag and
  managers. Codes are normalised by the server; read the result back.
- Updating `managerUserIds` replaces the whole manager list, so send everyone who
  should remain.
- A territory still used by contacts, companies, deals, leads or assignment profiles
  cannot be deleted. Deactivate it instead, or have the records reassigned first.

## Rates

- Rates are per person, per hour, and effective-dated: setting a rate starts a new
  period from `effectiveFrom` and closes the one in force. History is never rewritten,
  so `effectiveFrom` must be after the current period's start.
- Send amounts as decimal strings in the workspace's own currency code; ask if you are
  not sure which currency the workspace bills in, never assume one.
- A billing or cost rate you omit carries forward from the period being replaced.
- Cost rates reveal pay. They are hidden unless the credential's user may see them, and
  only such a user can set a rate at all. Do not repeat cost rates outside the
  conversation that asked for them.

## Work calendars

- A calendar sets working minutes per weekday, holidays and a timezone for the whole
  workspace, a team, or one person. The most specific one wins for each person.
- Calendars are effective-dated like rates: a change starts from `effectiveFrom`, must
  be after the current period's start, and carries forward anything you omit.
- At least one weekday needs working minutes. Minutes are per day, so an 8-hour day is
  480.
- These hours are the capacity people's logged time is measured against; confirm the
  scope and the start date before changing them.
- A person reading their own calendar uses `synatra-time`; this area manages everyone's.
