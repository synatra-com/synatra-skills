---
name: synatra-products
description: "Look up Synatra products over the external REST API. Use when a user asks whether a product exists, how many are in stock, what is available to sell, or what the current price is. Supports --env <workspace> to target a configured workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "📦",
        "requires": { "bins": ["curl", "jq"] },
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

Use the Synatra product catalogue REST API through the shared assistant workspace config.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace. Run `skills/shared/synatra-env-list.sh` to inspect configured workspaces.

## Helper Script

Run from the repository root:

```bash
skills/synatra-products/scripts/synatra-products.sh lookup --query "printer cartridge"
skills/synatra-products/scripts/synatra-products.sh lookup --sku "SKU-123"
skills/synatra-products/scripts/synatra-products.sh stock --query "printer cartridge"
skills/synatra-products/scripts/synatra-products.sh price --sku "SKU-123"
skills/synatra-products/scripts/synatra-products.sh list --search "support" --limit 20
skills/synatra-products/scripts/synatra-products.sh get <productId>
```

## Commands

- `lookup`: Search by name, description, SKU, or product id. Options: `--query`, `--sku`, `--product-id`, `--limit`.
- `stock`: Same lookup surface, trimmed to stock-relevant fields.
- `price`: Same lookup surface, trimmed to price-relevant fields.
- `list`: List catalogue entries. Options: `--search`, `--category`, `--limit`, `--cursor`, `--sort-by`, `--sort-order`.
- `get <productId>`: Fetch one product by canonical Synatra product id.

## Interpreting Stock

- Use `availableQty` for "how many can we sell?"
- Use `qtyOnHand` for physical stock.
- Use `allocatedQty` and `reservedQty` for committed stock.
- Check `stockUpdatedAt` or `stockAgeMins` before implying live inventory freshness.

## Permissions

- Read: `synatra:products:read`

The skill is read-only. Product creation, update, deletion, and external stock sync remain outside this assistant helper.
