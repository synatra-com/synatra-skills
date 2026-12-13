# Object model: custom fields, field options, labels, numbering

The object model is how each CRM object (contact, company, deal, lead, task,
project, product, order, invoice, meeting, call, note) is shaped for this
workspace. Every change here is visible to every member on every record of
that object, so read first and confirm the exact change with the admin.

## Which operation for what

| Goal | Read first | Then |
| --- | --- | --- |
| Add a custom field | `custom_fields.list` for the object | `custom_fields.create` |
| Rename, regroup, change flags, default, validation or options of a custom field | `custom_fields.list` | `custom_fields.update` |
| Change the order of fields in a group | `custom_fields.list` with the group | `custom_fields.reorder` with every field id in the group |
| Remove a custom field | `custom_fields.list` | `custom_fields.delete` (ask separately) |
| Add, rename or remove a field group | `custom_fields.list` (it returns the groups) | `custom_field_groups.create` / `.update` / `.delete` |
| Add or relabel an option of a built-in picklist (lead source, deal type, priority, ...) | `built_in_field_options.list` | `built_in_field_options.upsert` |
| Retire or bring back a built-in option | `built_in_field_options.list` with inactive options | `built_in_field_options.deactivate` / `.restore` |
| Reorder a built-in picklist | `built_in_field_options.list` | `built_in_field_options.reorder` with every active value |
| Rename a built-in field | `built_in_field_options.list` (shows the current override) | `built_in_field_overrides.update`; `built_in_field_overrides.reset` restores the default name |
| Rename an object ("Deals" to "Opportunities") | `object_settings.get` | `object_labels.update` with singular and plural |
| Record numbering (enabled, prefix, starting number) | `object_settings.get` | `object_settings.update` |
| Project delivery role roster defaults | `object_settings.get` for `project` and `synatra-directory` | `object_settings.update` with the complete `projectRoleRoster` |
| Default close date for new deals | `object_settings.get` for `deal` | `object_settings.update` with `defaultCloseDateDays` |
| Lead conversion field mappings | `object_settings.get` for `lead` | `object_settings.conversion_mappings.update` |

## Custom fields

- `fieldKey` is permanent: it names columns, filters, saved views and imports.
  Use lowercase letters, digits and underscores, starting with a letter, and do
  not reuse a built-in field's key. It must also be unique among the object's
  live custom fields; a clash is refused as a conflict — pick another key
  rather than deleting the existing field. `fieldType` and the object also cannot be
  changed after creation; to change them, create a new field and migrate.
- Field types: `text`, `textarea`, `number`, `rating`, `calculated`,
  `currency`, `percent`, `date`, `datetime`, `boolean`, `select`,
  `multiselect`, `email`, `phone`, `url`, `user`, `file`, `employee_count`,
  `contact`, `company`, `deal`, `lead`, `project`, `task`, `pipeline_stage`.
- `select` and `multiselect` need at least one option; a `select` may have one
  default option. Sending `options` on update replaces the whole list, so send
  the existing options with your change, exactly as read (`color: null` means
  no colour).
- Defaults must suit the type (a number for number fields, an option value for
  a select). A `user` field's default must be an active member of the
  workspace; resolve the person with `synatra-directory`. Defaults for other
  reference types (contact, company, deal, lead, project, task, pipeline
  stage, file) are stored as given and not resolved, so look the record id up
  first and never guess one. `calculated` fields take no default. Send
  `defaultValue: null` or `validation: null` to clear.
- A field can only go into a live group of the same object; `fieldGroupId: null` moves it back to ungrouped.
- A group with live fields cannot be deleted (409): move or delete its fields first.
- Reorder takes the complete list of the group's field ids, in the new order.
- Deleting a field hides the definition and cleans up its value projections
  (filtering and sorting indexes). Saved views, forms and layouts that
  reference it are not rewritten, so check them and say so when asking for
  approval.

## Project delivery role roster

Delivery roles name responsibilities such as project manager or estimator; they
are independent of access-control roles and never grant permissions. Read
`object_settings.get` for `project`, then resolve the Staff List against active
workspace members through `synatra-directory`. Write the full roster as
`projectRoleRoster: [{roleKey, label, userId?}]` with `object_settings.update` and
`objectType: "project"`. Omission preserves it; `[]` clears it. Other object types
cannot carry a roster. Use at most 100 entries with unique stable keys; a key starts
with a letter and contains up to 64 letters, digits, underscores or hyphens.

```bash
"$SYNATRA_CLI" request --operation object_settings.update --env "$SYNATRA_WORKSPACE" --input '{"objectType":"project","projectRoleRoster":[{"roleKey":"project_manager","label":"Project manager","userId":"USER-ID"}]}' --confirm yes --json
```

An entry may have no default person so creators select one at instantiation. All
roles used by a template must resolve before creation. Templates refer to the key;
renaming/removing a used key can make future creation require an explicit override.
Existing projects retain their resolved team. Configure R/A/C/I task roles and
phase owner roles through `synatra-projects`; the create sheet displays defaults
and accepts per-project overrides.

Custom-field **definitions** belong here; record **values** belong to the owning
record operations. Projects and deals accept a top-level `customFields` map on
create/update (and project template instantiation); it replaces the full map, so
preserve other values when changing one. Company values use the existing
`companies.update` metadata path: preserve the complete metadata bag when writing
`metadata.customFields`, since that operation replaces the supplied bag.

## Built-in field options and names

- Only some built-in fields are configurable; `built_in_field_options.list`
  answers "not found" for the others. Currency pickers are system-locked: the
  list shows their options (policy `systemLocked`) but writes are refused.
- Prefer `deactivate` over deleting: records that already use an option keep
  it, and it can be restored.
- `upsert` with the value of an existing option relabels or recolours it
  (colours are `#rrggbb`).

## Object names and numbering

- `object_labels.update` sets both the singular and plural name. Sending the
  default pair shown by `object_settings.get` removes the custom name.
- Renaming an object needs a higher level of configuration access than the
  other changes here; if it is refused, say the admin must do it or grant it.
- Numbering applies to numbered objects only (projects, orders, invoices,
  calls, meetings, notes). Task numbers are fixed and cannot be configured.
  Once numbers have been issued the format (prefix) is locked; changing the
  starting number re-seeds the next number, and lowering it below numbers
  already issued will issue those numbers again. Treat both as consequential
  and confirm them explicitly.

## Default close date for new deals

Read `object_settings.get` with `objectType: "deal"` to see `defaultCloseDateDays`.
A whole number from 1 to 3650 sets the close date that many calendar days after
creation, counted in the workspace time zone, when a new deal has no close date.
`null` means the default is off. To set it to 30 days, run:

```bash
"$SYNATRA_CLI" request --operation object_settings.update --env "$SYNATRA_WORKSPACE" --input '{"objectType":"deal","defaultCloseDateDays":30}' --confirm yes --json
```

Use `"defaultCloseDateDays":null` in the same command to turn it off. Omitting the
field preserves the current value.

## Lead conversion mappings

- The update replaces all three lists (to contact, to company, to deal); send
  every list, including the unchanged ones, from `object_settings.get`.
- Map lead fields (`sourceField`) to fields on the target object
  (`targetField`). Custom fields are written `cf:<fieldKey>` on either side
  (for example `cf:budget_band`); use `custom_fields.list` for the lead or
  target object to find live keys.
- Only fields conversion actually copies are accepted: the lead's own
  contact, company, address, attribution and scoring fields as sources, and
  plain data fields on the contact, company or deal as targets. Owner, team,
  territory, company links and pipeline stages are set by conversion itself
  and cannot be mapped; an unknown field or a `cf:` key that is not a live
  custom field is refused.
- `transformType` is optional and one of `copy` (the default), `uppercase` or
  `lowercase`; it only changes text values. Reads always report it (`copy`
  when none was set), so unchanged lists can be sent back as read. A mapping
  already saved (including one made in the app to a field the API would not
  accept) is kept when sent back unchanged; new mappings must use the fields
  above.
