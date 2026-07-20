---
name: synatra-products
description: "Look up Synatra products over the external REST API. Use when a user asks whether a product exists, how many are in stock, what is available to sell, or what the current price is. Supports --env <workspace> to target a configured workspace."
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

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-products --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use the Synatra product catalogue REST API through the shared assistant workspace config.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

After the shared preflight, use `--env <workspace>` to target the selected routing alias. `skills/shared/synatra-env-list.sh` only inspects cached aliases and cannot determine remote access.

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

## Interpreting Stock

- Use `availableQty` for "how many can we sell?"
- Use `qtyOnHand` for physical stock.
- Use `allocatedQty` and `reservedQty` for committed stock.
- Check `stockUpdatedAt` or `stockAgeMins` before implying live inventory freshness.
