---
name: synatra-products
description: "Look up and manage Synatra products over the external REST API. Use when a user asks whether a product exists, how many are in stock, what is available to sell, or what the current price is, or wants a catalogue entry created, updated, or deleted."
metadata:
  {
    "openclaw":
      {
        "emoji": "📦",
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

# Synatra Products

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-products --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Use the product catalogue in the verified workspace.

<!-- mcp:omit -->
## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

For CLI commands, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.
<!-- /mcp:omit -->


<!-- mcp:omit -->
## Helper Script

Run from the repository root:

```bash
skills/synatra-products/scripts/synatra-products.sh --env "$SYNATRA_WORKSPACE" lookup --query "printer cartridge"
skills/synatra-products/scripts/synatra-products.sh --env "$SYNATRA_WORKSPACE" lookup --sku "SKU-123"
skills/synatra-products/scripts/synatra-products.sh --env "$SYNATRA_WORKSPACE" stock --query "printer cartridge"
skills/synatra-products/scripts/synatra-products.sh --env "$SYNATRA_WORKSPACE" price --sku "SKU-123"
skills/synatra-products/scripts/synatra-products.sh --env "$SYNATRA_WORKSPACE" list --search "support" --limit 20
skills/synatra-products/scripts/synatra-products.sh --env "$SYNATRA_WORKSPACE" get <productId>
```

## Commands

- `lookup`: Search by name, description, SKU, or product id. Options: `--query`, `--sku`, `--product-id`, `--limit`.
- `stock`: Same lookup surface, trimmed to stock-relevant fields.
- `price`: Same lookup surface, trimmed to price-relevant fields.
- `list`: List catalogue entries. Options: `--search`, `--category`, `--limit`, `--cursor`, `--sort-by`, `--sort-order`.
- `get <productId>`: Fetch one product by canonical Synatra product id.
<!-- /mcp:omit -->
<!-- mcp:only
## Reads

`products_lookup` finds a product by name, description, SKU or ID, for stock and price questions. `products_list` pages through the catalogue.

```text
products_lookup({"query":"printer cartridge"})
products_lookup({"sku":"SKU-123"})
products_list({"search":"support","limit":20})
products_get({"productId":"PRODUCT-ID"})
```
-->

## Catalogue writes

Before you create, update or delete a catalogue entry (CLI: use the canonical
request, because the helper script lacks these operations), search the
catalogue first — a near-duplicate SKU or name usually means the product
already exists.

- Custom fields are not settable here. Use `products.custom_fields.update` after
  the create/update, and discover valid `fieldKey` values first.
- Omit `currency` on create unless the user named one; the workspace currency is
  used. Never substitute a currency or a price the user did not give.
- Delete is a soft delete gated by the products delete permission, which is
  separate from write (CLI: `capabilities list` shows the exact scope). Do not
  delete a product to "hide" it or to correct a price — update it instead.
- A product referenced by existing deal, quote, order, or invoice lines stays
  referenced after deletion; say so before deleting.

```bash
"$SYNATRA_CLI" request --operation products.create --env "$SYNATRA_WORKSPACE" --input '{"name":"Annual licence","unitPrice":1200,"sku":"LIC-1"}' --confirm yes --json
"$SYNATRA_CLI" request --operation products.update --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID","unitPrice":1300}' --confirm yes --json
"$SYNATRA_CLI" request --operation products.delete --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID"}' --confirm yes --json
```

## Integration-mastered products (unlink, delete, and provider removal)

Products synced from Xero, QuickBooks, or Unleashed are locked under
`external_master` ownership: `products.delete` (and locked-field edits) return
`403 INTEGRATION_MASTERED` naming `products.unlink_integration`.

- **Unlink in Synatra only (default cleanup):** Call
  `products.unlink_integration` (requires the products write permission), then
  call `products.delete` if you want to remove the Synatra record.
  - Omit `source` and `configId` to unlink all connected integrations, or pass
    both together to unlink one specific connection.
  - `suppressReimport` defaults to `true`, recording an active suppression on
    the immutable provider ID (`external_id` / `guid`, never the mutable SKU /
    `code`) so future inbound syncs skip the unlinked item while still
    importing any brand-new provider item that reuses the same SKU. Pass
    `suppressReimport: false` only if you want the next sync to re-import it.
  - Normal `products.unlink_integration` and `products.delete` **never** delete
    or deactivate anything in Xero or QuickBooks.
- **Explicit opt-in removal in Xero or QuickBooks:** Only when the user
  explicitly asks to remove or clean up the item inside Xero or QuickBooks too,
  call `products.remove_from_provider` (requires the integration write and
  products write permissions, plus the products delete permission when
  `deleteProduct: true`).
  - Deletes the item in Xero or marks it inactive in QuickBooks (`Active: false`),
    then unlinks and suppresses re-import in Synatra.
  - If Xero refuses deletion (for example tracked inventory or items referenced
    on invoices, quotes, or bills), the result reports `blocked_by_provider`
    with the provider's reason instead of failing the whole call. Set
    `unlinkOnBlocked: true` to still unlink/suppress in Synatra when blocked, or
    leave it `false` (default) to keep the Synatra link intact for review.
  - Pass `deleteProduct: true` to also soft-delete the Synatra product once no
    external master remains.
  - If the Xero item is already deleted in Xero, the result reports
    `already_absent` and the unlink and the Synatra delete still finish.
  - Each call uses one Xero API call per linked connection. A Xero organisation
    allows about 5,000 calls a day and 60 a minute, shared with invoice, contact
    and catalogue sync. Removal stops while the organisation is down to its last
    daily calls (up to 500), so invoices and contacts can still sync.
  - Errors. When the call fails, nothing changed for that connection: the product
    stays linked, no re-import suppression is recorded and the product is not
    deleted. Retrying the same call is safe.

    | Status and code | Meaning | What to do |
    | --- | --- | --- |
    | `429 PROVIDER_RATE_LIMITED`, `details.rateLimit: "daily"` | The Xero organisation used its daily API limit. | Stop the run. Retry after `details.retryAt` (also `Retry-After`). |
    | `429 PROVIDER_RATE_LIMITED`, `details.rateLimit: "daily_reserve"` | Synatra stopped to keep the last daily calls for invoices and contacts. | Stop the run. Retry after `details.retryAt` or the next daily reset. |
    | `429 PROVIDER_RATE_LIMITED`, `details.rateLimit: "minute"` or `"concurrent"` | The per-minute limit, or too many calls at once. | Wait until `details.retryAt`, then continue one call at a time. |
    | `409 PROVIDER_RECONNECT_REQUIRED` | The Xero or QuickBooks connection was revoked. | Ask a person to reconnect it in the integration settings. |
    | `500 INTERNAL_ERROR` | Another provider or server failure. | Retry once later. If it fails again, report it. |

    `details.retryAfter` is the wait in milliseconds. `details.completedTargets`
    appears when the product has several connections and some finished before
    the failure: those are unlinked, and the product is not deleted.
  - For a bulk run, call one product at a time. On `PROVIDER_RATE_LIMITED` with
    `daily` or `daily_reserve`, stop the whole run and report how many products
    are left, instead of retrying each product.
- **Inspecting or reversing suppressions:** Use
  `externalIdentities.suppressions.list` (integration read permission) to view
  active `unlink`, `delete`, or `merge` suppressions, and
  `externalIdentities.suppressions.clear` (integration write permission) to let
  a previously suppressed provider ID re-import on a future sync.

```bash
"$SYNATRA_CLI" request --operation products.unlink_integration --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation products.remove_from_provider --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID","deleteProduct":true}' --confirm yes --json
"$SYNATRA_CLI" request --operation externalIdentities.suppressions.list --env "$SYNATRA_WORKSPACE" --input '{"entityType":"product","reason":"unlink"}' --json
"$SYNATRA_CLI" request --operation externalIdentities.suppressions.clear --env "$SYNATRA_WORKSPACE" --input '{"entityType":"product","source":"xero","sourceConfigId":"CONFIG-ID","keyType":"external_id","value":"XERO-ITEM-ID"}' --confirm yes --json
```

## Sales accounts (GL codes)

A product's sales account is per accounting connection: a code only exists in
the Xero or QuickBooks organisation it came from.

- Run `products.sales_accounts.list` first. It gives each connection's
  `integrationConfigId`, the current `accountCode` and the `accounts` you can
  choose. Never type a code the list does not show.
- `accountSource: "item"` means the account comes from the linked provider
  item. `products.sales_accounts.set` refuses it; the user changes it in Xero or
  QuickBooks.
- An empty `accounts` list means the connection has not synced its chart of
  accounts. Tell the user to refresh tax rates on the connection.
- Xero invoice lines use this code unless the line has its own GL code. For
  QuickBooks, the code applies when the product is pushed as an item.

```bash
"$SYNATRA_CLI" request --operation products.sales_accounts.list --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID"}' --json
"$SYNATRA_CLI" request --operation products.sales_accounts.set --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID","integrationConfigId":"CONFIG-ID","accountCode":"200"}' --confirm yes --json
```

## Interpreting Stock

- Use `availableQty` for "how many can we sell?"
- Use `qtyOnHand` for physical stock.
- Use `allocatedQty` and `reservedQty` for committed stock.
- Check `stockUpdatedAt` or `stockAgeMins` before implying live inventory freshness.

## Change history

To answer who changed a field on a product (for example its price) and when, use `change_history.record.list` with `objectType: "product"` and the record's id as `entityId` (MCP `change_history_record_list`). The `synatra-capabilities` skill describes the filters and paging.
