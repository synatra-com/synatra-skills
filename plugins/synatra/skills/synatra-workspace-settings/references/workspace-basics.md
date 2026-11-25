# Workspace basics: regional settings, name, privacy default history, brand kits

Use the capability list for exact operations, fields and permissions. This page is
workflow guidance only.

## Regional settings

- Currency, locale, timezone and country drive **all** formatting in the workspace:
  money, dates, times and numbers on every screen, document and email.
  Treat a change as workspace-wide, not cosmetic, and confirm it with the admin.
- Read the current settings first. A value that reads as unset means the app is
  falling back to its country defaults; say so rather than guessing what the admin
  sees.
- Send only the keys you are changing. The update is partial and the server keeps
  every other workspace setting as it is.
- Use standard codes: an ISO 4217 currency (`GBP`, `EUR`, `USD`), a BCP 47 locale
  (`en-GB`, `de-DE`), an IANA timezone (`Europe/London`, `America/New_York`) or
  `UTC`, and a two-letter upper-case country code (`GB`, `DE`). The server stores
  the canonical spelling of locale and timezone, so read the settings back after a
  change. Pick the locale and currency that match
  the country unless the admin says otherwise.
- Never hard-code a currency or locale in anything you produce for the workspace
  (templates, quotes, copy). Read the workspace settings and let them drive
  formatting.
- Changing the currency does not convert existing amounts on deals, quotes, orders
  or budgets; each record keeps the currency it was created in. Mention this when
  the admin changes currency on a workspace that already has financial records.

## Workspace name

- The name appears across the app, in notifications and on customer-facing
  documents. Confirm the exact spelling and capitalisation before renaming.

## Notebook privacy default history

- The notebook privacy defaults decide who can see every new notebook page:
  `defaultPrivacyBaseline` for bare pages, and `linkedPrivacyBaselines` for pages
  created linked to a record type. Unset means restricted for bare pages and
  workspace-visible for linked pages.
- Read the privacy default history to say who changed a default, when, and from
  what to what. Changes before 2 November 2026 were not recorded.
- The actor is an account, not proof of a person; `origin.via` says whether a
  signed-in client or a server path (API credential or assistant) made the change,
  and `origin.apiKeyId` names the API key when there was one.
- Admins see the same history under the defaults on Settings > Privacy.
- Changing these defaults stays in the app's Privacy settings.

## Brand kits

- List the kits first and change an existing kit rather than creating a near-copy.
  Archived kits are hidden unless you ask for them.
- A kit is a palette of swatches plus mappings: the three foundations (surface,
  primary text, primary action) and optional role overrides point at swatch ids.
  Swatch ids are stable; keep them when you edit a colour. To remove a swatch,
  reassign every foundation or role that uses it in the same update.
- Colours are hex values; fonts come from the shared web-safe catalogue. If the
  server rejects a value, report its message rather than retrying variations.
- Logos: create an upload URL, POST the image bytes to it with the file's content
  type, and pass the returned `storageId` as the kit's logo. Only PNG or JPEG up to
  2 MB is accepted, because the quote PDF cannot render other formats. Each upload
  URL works once, and a `storageId` is only accepted in the workspace it was
  uploaded to: to reuse another workspace's logo, upload the file again here. Treat
  the upload URL as a short-lived secret: use it straight away and do not show or
  store it.
- Logo over MCP: call `brand_kits_logo_upload_url_create` (no input). It returns
  `uploadUrl`. POST the image bytes from a shell, for example
  `curl -sS --fail -X POST -H 'Content-Type: image/png' --data-binary @logo.png '<uploadUrl>'`,
  and read `storageId` from the JSON reply. Then call `brand_kits_update` with
  `brandKitId` and `logo: {"storageId": "<storageId>", "alt": "<alt text>"}`, or
  pass the same `logo` to `brand_kits_create`. There is no separate confirm step.
  A hosted chat client with no shell cannot send the bytes; ask the admin to
  upload the logo on Settings > Brand.
- The workspace default kit brands every form and site without an explicit kit.
  Setting a new default replaces the old one. Archiving the default clears it;
  forms and sites already using an archived kit keep their branding.
- Published forms and sites keep the branding they were published with; tell the
  admin that pages need republishing to pick up kit changes.
- Creating a kit needs a stable `clientOperationId` (for example
  `brand-kit:<workspace-slug>:<kit-name>`); reuse it if you retry.
