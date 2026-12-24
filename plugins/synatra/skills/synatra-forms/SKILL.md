---
name: synatra-forms
description: "Create, manage, publish, and query forms and submissions in Synatra. Use when a user wants to create a new form, list existing forms, check form submissions, publish or unpublish a form, or build a form for feedback, lead capture, event registration, or another purpose. Supports multi-step forms with field configuration, conditional logic, and CRM field mapping."
metadata:
  {
    "openclaw":
      {
        "emoji": "📝",
        "requires": { "bins": ["jq"] },
        "install":
          [
            {
              "id": "brew-jq",
              "kind": "brew",
              "formula": "jq",
              "bins": ["jq"],
              "label": "Install jq (brew)",
            },
          ],
      },
  }
---

# Synatra Forms Skill

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-forms --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Create, manage, publish, and query forms and submissions in Synatra through the HTTP API.

<!-- mcp:omit -->
## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

For CLI commands, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.
<!-- /mcp:omit -->


<!-- mcp:omit -->
## Workspace Targeting

Every CLI command requires `--env <workspace>`. Select the workspace from the
user's request or ask before proceeding; never infer it from configured
defaults. For CLI examples, set `SYNATRA_WORKSPACE` to the verified local routing alias.

## Helper Script

Use the bundled script for common operations:

```bash
# List all forms
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" list

# List published forms only
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" list --published

# Get form details (use UUID from list output)
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" get <form-uuid>

# Create a simple one-step form
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --name "Feedback Form" --steps-json '[{"id":"step1","title":"Your Feedback","position":0,"fields":[{"id":"name","type":"text","label":"Your Name","required":true},{"id":"email","type":"email","label":"Email","required":true},{"id":"message","type":"textarea","label":"Message","required":true}]}]'

# Create a form from a JSON file
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --name "Event Registration" --steps-file ./my-form-steps.json

# Update a form
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes update <form-uuid> --name "Updated Form Name"

# Publish a form (makes it publicly accessible)
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes publish <form-uuid>

# Unpublish a form
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes unpublish <form-uuid>

# Delete a form (soft delete)
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete <form-uuid>

# List submissions for a form
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" responses <form-uuid>

# Get a single submission
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" response <response-uuid>

# All commands support --env for workspace targeting
skills/synatra-forms/scripts/synatra-forms.sh --env dev list
skills/synatra-forms/scripts/synatra-forms.sh --env dev --confirm yes create --name "Test Form" --steps-file ./steps.json
```
<!-- /mcp:omit -->
<!-- mcp:only
## Calls

Publishing makes a form public. A delete is a soft delete.

```text
forms_list({"isPublished":true})
forms_get({"formId":"FORM-ID"})
forms_create({"name":"Feedback form","steps":[{"id":"step1","title":"Your feedback","position":0,"fields":[{"id":"name","type":"text","label":"Your name","required":true},{"id":"email","type":"email","label":"Email","required":true},{"id":"message","type":"textarea","label":"Message","required":true}]}]})
forms_update({"formId":"FORM-ID","name":"Updated form name"})
forms_publish({"formId":"FORM-ID"})
forms_unpublish({"formId":"FORM-ID"})
forms_delete({"formId":"FORM-ID"})
forms_responses_list({"formId":"FORM-ID"})
forms_responses_get({"formId":"FORM-ID","responseId":"RESPONSE-ID"})
```
-->

## Operations

### List Forms

Query forms with optional filters.


#### Filter Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `isActive` | boolean | Filter by active status (`true` or `false`) |
| `isPublished` | boolean | Filter by published status (`true` or `false`) |
| `limit` | number | Max results (default: 50) |
| `cursor` | string | Pagination cursor from previous response |

### Get Form Details

Retrieve a single form with full configuration and backend-owned delivery metadata.


Key blocks returned by a form read:

- `publication`
  - `isPublished`
  - `publishedVersion`
  - `publishedAt`
- `delivery`
  - `livePath`
  - `publishedPreviewPath`
  - `draftPreviewPath`
  - `embedPath`
  - `iframeEmbedCode`
- `submission`
  - `hosted.endpointPath`
  - `staticSite.endpointPath`
- `schema`
  - normalized `steps`
  - normalized `options`
  - explicit `storageMode`
  - `storage.writesToCrm`
- `submissionBehavior`
  - validation, navigation, confirmation, consent, and messaging rules

Legacy aliases are still present for compatibility:

- `publicUrl` = `delivery.livePath`
- `embedCode` = `delivery.iframeEmbedCode`

Use these API-owned blocks instead of reconstructing live URLs, embed code, submit endpoints, or field storage semantics yourself.

<!-- mcp:omit -->
Examples:

```bash
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" get <form-uuid> | jq '.delivery'
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" get <form-uuid> | jq '.submission'
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" get <form-uuid> | jq '.publication'
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" get <form-uuid> | jq '.schema.steps[].fields[] | {id, label, storageMode}'
```
<!-- /mcp:omit -->

### Create Form

Create a new form with multi-step configuration.


#### Create Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | string | Yes | Form name |
| `description` | string | No | Form description |
| `type` | string | No | Form type (default: "multi-step") |
| `steps` | array | Yes | Array of step objects (see Step Schema below) |
| `layout` | object | No | Layout config (type, maxWidth, padding, etc.) |
| `settings` | object | No | Form settings (see Settings Schema below) |

#### Step Schema

```json
{
  "id": "unique-step-id",
  "title": "Step Title",
  "description": "Optional step description",
  "position": 0,
  "fields": [ /* field objects */ ],
  "imageLayout": null,
  "nextStepLogic": null,
  "conditionalFields": null
}
```

#### Field Schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | string | Yes | Unique field identifier |
| `type` | string | Yes | Field type (see types below) |
| `label` | string | Yes | Display label |
| `placeholder` | string | No | Placeholder text |
| `required` | boolean | No | Whether field is required |
| `helpText` | string | No | Help text shown below field |
| `options` | string[] | No | Options for select/radio/checkbox fields |
| `width` | string | No | Field width (e.g., "full", "half") |
| `minLength` | number | No | Minimum text length |
| `maxLength` | number | No | Maximum text length |
| `min` | number | No | Minimum number value |
| `max` | number | No | Maximum number value |
| `storageMode` | string | No | "crm" (maps to CRM field) or "response_only" |
| `crmMapping` | object | No | CRM field mapping (when storageMode is "crm") |
| `systemKey` | string | No | Built-in question marker: "heard_about" or "heard_about_other" (see below) |

#### Email field for workflows

A "Form Submitted" workflow that acts on the person's contact or lead, or replies to them through `contact.email`, needs the form's built-in email field. Give that field `"storageMode": "crm"` and `"crmMapping": {"objectType": "lead", "fieldKey": "email", "isBuiltIn": true}`. Without it, the submission creates no contact or lead, so the trigger has no `contact.*` or `lead.*` variables. A custom CRM-mapped email field gives only `mappedValues.<fieldKey>`: a reply can use it in `to`, but no contact is linked. A `response_only` field is never available to workflows. Also make the built-in email field `required` and do not hide it with a condition. Then `contact.email`, `contact.id` and `lead.id` always have a value.

#### Field Types

- `text` — Single-line text input
- `email` — Email address input
- `phone` — Phone number input
- `textarea` — Multi-line text input
- `number` — Numeric input
- `select` — Dropdown select (requires `options`)
- `radio` — Radio button group (requires `options`)
- `checkbox` — Checkbox group (requires `options`)
- `date` — Date picker
- `url` — URL input
- `currency` — Currency input (supports `currency` property)
- `consent` — Consent/GDPR checkbox

#### "How did you hear about us?" (built-in question)

Add it as two response-only fields; Marketing → Performance counts the answers by value:

```json
{ "id": "heard-about", "type": "radio", "label": "How did you hear about us?", "storageMode": "response_only",
  "systemKey": "heard_about",
  "crmFieldOptions": [
    { "value": "search", "label": "Search engine" }, { "value": "ai_assistant", "label": "AI assistant" },
    { "value": "social", "label": "Social media" }, { "value": "referral", "label": "Friend or colleague" },
    { "value": "event", "label": "Event" }, { "value": "other", "label": "Other" }] }
{ "id": "heard-about-other", "type": "text", "label": "Please specify", "storageMode": "response_only",
  "systemKey": "heard_about_other",
  "conditionalDisplay": [{ "fieldId": "heard-about", "operator": "equals", "value": "other", "action": "show" }] }
```

Keep the six values; labels may be reworded (only the stored value is counted, never the label). One per form. Set the form's `enableConditionalLogic: true`, or every renderer ignores the `conditionalDisplay` rule and always shows "Please specify". It never writes CRM fields, including `source`.

#### Settings Schema

```json
{
  "enableAutoSave": false,
  "allowBackNavigation": true,
  "showProgressIndicator": true,
  "enableConditionalLogic": true,
  "requireConfirmation": false,
  "submitButtonText": "Submit",
  "successMessage": "Thank you for your submission!",
  "errorMessage": "Something went wrong. Please try again.",
  "allowedOrigins": ["https://example.com"]
}
```

### Update Form

Update an existing form (partial update).


#### Update Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `name` | string | New form name |
| `description` | string | New description |
| `type` | string | New form type |
| `steps` | array | Replace all steps |
| `layout` | object | New layout config |
| `settings` | object | New settings |
| `isActive` | boolean | Activate or deactivate |

### Publish Form

Make a form publicly accessible. Increments the version number and syncs to Azure for public hosting.


Returns: `{ id, version, publishedAt }`

### Unpublish Form

Remove public access for a form.


Returns: `{ id, isPublished: false }`

### Delete Form

Soft delete a form.


### List Form Responses

Query submissions for a form.


#### Response Filter Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `from` | string | Submitted at or after, as a date-time with offset (`2026-11-01T00:00:00Z`) |
| `to` | string | Submitted at or before, as a date-time with offset |
| `limit` | number | Max results (default: 50) |
| `cursor` | string | Pagination cursor |

### Get Form Response

Retrieve a single submission with full detail.


Returns: responseData, responseBreakdown, stepResponses, UTM data, referrer, contact/lead linkage, etc.

## Approval Workflow

Read the generated reference for each operation's current approval policy.
Regardless of server policy, obtain user approval for every
write or delete (CLI: then pass `--confirm yes`). Preserve any server-side approval challenge.

<!-- mcp:omit -->
## Common Use Cases

### "Build me a feedback form"

1. Create the form with appropriate fields
2. Publish it to make it accessible

```bash
# Create
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --name "Customer Feedback" --steps-json '[{"id":"s1","title":"Feedback","position":0,"fields":[{"id":"name","type":"text","label":"Name","required":true},{"id":"email","type":"email","label":"Email","required":true},{"id":"rating","type":"select","label":"Rating","required":true,"options":["5 - Excellent","4 - Good","3 - Average","2 - Poor","1 - Terrible"]},{"id":"feedback","type":"textarea","label":"Comments","required":false}]}]'

# Publish (use the returned form ID)
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes publish <form-uuid>
```

### "What forms do we have?"

```bash
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" list
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" list --published  # Only published forms
```

### "How many submissions did the contact form get?"

```bash
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" responses <form-uuid>
```

### "Create an event registration form"

```bash
skills/synatra-forms/scripts/synatra-forms.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --name "Event Registration" --steps-json '[
  {"id":"s1","title":"Personal Details","position":0,"fields":[
    {"id":"name","type":"text","label":"Full Name","required":true},
    {"id":"email","type":"email","label":"Email","required":true},
    {"id":"phone","type":"phone","label":"Phone Number","required":false}
  ]},
  {"id":"s2","title":"Event Details","position":1,"fields":[
    {"id":"session","type":"select","label":"Which session?","required":true,"options":["Morning Workshop","Afternoon Workshop","Full Day"]},
    {"id":"dietary","type":"select","label":"Dietary Requirements","required":false,"options":["None","Vegetarian","Vegan","Gluten-free","Other"]},
    {"id":"notes","type":"textarea","label":"Anything else we should know?","required":false}
  ]}
]'
```
<!-- /mcp:omit -->
<!-- mcp:only
## Common use cases

- "Build me a feedback form": create the form with the fields, show it to the user, then publish it with the returned form ID.
- "What forms do we have?": list the forms, with `isPublished: true` for published forms only.
- "How many submissions did the contact form get?": list the form's responses and follow the cursor.
-->

## Error Handling

All endpoints return standard HTTP status codes:

- `200` — Success
- `201` — Created
- `204` — Deleted
- `400` — Bad Request (invalid parameters or field storage consistency error)
- `401` — Unauthorized (missing or invalid API key)
- `403` — Forbidden (API key lacks required permission)
- `404` — Not Found (form/response doesn't exist)
- `500` — Internal Server Error

Error responses have format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Missing required field: name"
  }
}
```

## Security

Use the generated reference for exact permissions. Operations are scoped to the
workspace credential; never substitute a tenant or workspace inferred from a
default. Delete is soft delete, but still requires explicit approval.
