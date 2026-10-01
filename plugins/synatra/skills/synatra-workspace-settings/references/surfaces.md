# Record surfaces: field placement, create templates, list views

How records look and how people find them: which fields appear where on a record,
what the "new record" form asks for, and the saved views on each list. The exact
operations, bodies, and permissions come from `capabilities list` and
`references/operations.generated.md`; this page is the workflow.

## Who can change what

- **Record layouts and create templates** need the workspace's configuration
  access, the same access as the Object Settings screen in the app. A refusal means
  the credential's user cannot configure objects; say so rather than retrying.
- **List views** need CRM access. Anyone with CRM write access can save views, but
  **only the owner of a saved view can change or delete it**, even when it is
  shared. System views (the built-in ones) are read-only, and so, through the
  API, are saved views with no owner (`ownerId: null`); those can only be changed
  in the app. If the admin wants a teammate's view changed, the teammate does it,
  or you create a new shared view.

## Record layouts (field placement)

Each object has placements: the record header, overview, sidebar (tasks and
projects only), the full and quick create forms, and the quick view. Not every
object supports every placement; the server refuses an unsupported pair.

1. List the current layouts for the object. No entry for a placement means it uses
   the built-in layout.
2. Get the fields you can place: built-in fields by their key, custom fields as
   `cf:<fieldKey>` (read custom fields first). Calculated custom fields can only
   go on the full create form, and the quick create form only takes a short list
   of built-in fields; the server names any key it refuses.
3. Saving a placement **replaces** its whole ordered field list and sets 1, 2, or 3
   columns. Send the full list, not just the field you are adding.
4. Resetting a placement removes the workspace's override so the built-in layout
   applies again.

## Create templates

The create form for contacts, companies, leads, deals, tasks, and projects is split
into zones (for example `hero`, `quick_attributes`, `details`, `custom_fields`).
Each field may only sit in certain zones, a field may appear once, and the `hero`
zone must have at least one field.

1. Get the template. `null` means the built-in form is in use.
2. Build the complete zone list and save it; it **replaces** the previous
   template. Only some zones take a column count (the details, commercial,
   relationships and custom-field zones, depending on the object); sending
   `layout` on any other zone is **refused** (`INVALID_CREATE_TEMPLATE_ZONE_LAYOUT`),
   so leave it off there.
3. On a validation refusal, the message names the zone or field at fault: fix that
   and retry, do not drop fields silently.
4. Reset to go back to the built-in form.

## List views

1. List the views for the object type. The result includes system views and every
   saved view the caller can see; `isShared`, `isDefault`, `isSystem`, and `ownerId`
   say what each one is.
2. A new view belongs to the caller. Make it `isShared` to publish it to the
   workspace.
3. **Warning — `isDefault` is workspace-wide.** Setting it makes this view the
   default for that object type and clears the default on **every** other view of
   that type in the workspace, including other members' personal defaults. It is
   the same in the app. Confirm with the admin before setting it.
4. Filters are one group of conditions joined by `and` or `or`. Send the whole group
   on update; a group with no conditions clears the filters. Changing filters
   recounts the view in the background, so its count may lag for a moment.
5. **Leave `canonicalFilters` out of any update that is not a filter change** — the
   stored filters are then kept exactly as they are. A view saved in the app may
   come back with a nested group (for example `(A or B) and C`). That cannot be
   written through the API, and **never flatten it**: flattening mixed `and`/`or`
   changes which records the view shows. If the admin wants such a filter
   changed, show them the current filter, agree a replacement that is one group
   of conditions, and send that; otherwise change it in the app.
6. A view's `columns` and `sorting` can be sent back on update exactly as read;
   change only what the admin asked for.
7. Create takes a `clientOperationId`. Reuse it when retrying a create whose
   response was lost; the original view comes back and no duplicate is filed.
8. List-view writes are limited per person; on a 429, wait for the `Retry-After`
   interval before retrying, and do not loop.
9. Deleting a view removes it for its owner and everyone it was shared with. Ask
   separately before deleting a shared view.
