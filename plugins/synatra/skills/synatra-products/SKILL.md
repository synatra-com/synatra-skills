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
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-products --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use the Synatra product catalogue REST API through the shared assistant workspace config.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

After the shared preflight, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.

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

## Catalogue writes

Creating, updating, and deleting a catalogue entry go through the canonical CLI
request surface, not the helper script. Before any of them, search the
catalogue first — a near-duplicate SKU or name usually means the product
already exists.

- Custom fields are not settable here. Use `products.custom_fields.update` after
  the create/update, and discover valid `fieldKey` values first.
- Omit `currency` on create unless the user named one; the workspace currency is
  used. Never substitute a currency or a price the user did not give.
- Delete is a soft delete gated by the products delete permission, which is
  separate from write (`capabilities list` shows the exact scope). Do not
  delete a product to "hide" it or to correct a price — update it instead.
- A product referenced by existing deal, quote, order, or invoice lines stays
  referenced after deletion; say so before deleting.

```bash
"$SYNATRA_CLI" request --operation products.create --env "$SYNATRA_WORKSPACE" --input '{"name":"Annual licence","unitPrice":1200,"sku":"LIC-1"}' --confirm yes --json
"$SYNATRA_CLI" request --operation products.update --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID","unitPrice":1300}' --confirm yes --json
"$SYNATRA_CLI" request --operation products.delete --env "$SYNATRA_WORKSPACE" --input '{"productId":"PRODUCT-ID"}' --confirm yes --json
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
