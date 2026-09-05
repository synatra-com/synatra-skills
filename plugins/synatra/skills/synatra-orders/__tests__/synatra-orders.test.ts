import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const skill = fs.readFileSync(SKILL_PATH, "utf8");

describe("synatra-orders scope contract", () => {
  it("covers both order and invoice reads plus draft line editing", () => {
    for (const operation of [
      "orders.get",
      "orders.line_items.create",
      "orders.line_items.update",
      "orders.line_items.delete",
      "invoices.get",
      "invoices.line_items.create",
      "invoices.line_items.update",
      "invoices.line_items.delete",
    ]) expect(skill).toContain(operation);
  });

  it("refuses to claim record creation or lifecycle authority it does not have", () => {
    expect(skill).toMatch(/does \*\*not\*\* create an order or an invoice/i);
    expect(skill).toMatch(/minted by deal or quote conversion and by ERP sync/i);
    expect(skill).toMatch(/does \*\*not\*\* change status, send, void, record a payment, reorder lines/i);
    expect(skill).toMatch(/say so plainly instead of approximating it with a line edit/i);
  });

  it("has no list operation and says how to resolve an ID instead", () => {
    expect(skill).toMatch(/There is no list operation for orders or invoices/i);
    expect(skill).toContain("synatra-deals");
    expect(skill).toContain("synatra-companies");
    expect(skill).toMatch(/Do not guess an ID/i);
  });
});

describe("synatra-orders server rules", () => {
  it("states the draft-only rule as a server refusal, not a preference", () => {
    expect(skill).toMatch(/Draft-only is a hard server rule/i);
    expect(skill).toContain("orderStatus");
    expect(skill).toContain("invoiceStatus");
    expect(skill).toMatch(/do not attempt the write to "see what happens"/i);
    expect(skill).toMatch(/do not propose a status change to make the edit possible/i);
  });

  it("surfaces the 200-line cap and the quantity-only edit", () => {
    expect(skill).toMatch(/at most \*\*200 line items\*\*/i);
    expect(skill).toMatch(/Only \*\*quantity\*\* is editable on an existing line/i);
    expect(skill).toMatch(/Unit price, discount, and tax stay as they were snapshotted/i);
    expect(skill).toMatch(/remove it and add a replacement/i);
  });

  it("warns that a budget-derived invoice line moves the budget", () => {
    expect(skill).toContain("budgetId");
    expect(skill).toMatch(/moves that budget's invoiced total by the same amount, net of tax/i);
    expect(skill).toMatch(/do not present it as a local edit to one invoice/i);
  });
});

describe("synatra-orders execution discipline", () => {
  it("keeps capability discovery and approval ahead of every write", () => {
    expect(skill).toContain("<!-- synatra-capability-source -->");
    expect(skill).toContain("--skill synatra-orders");
    expect(skill).toMatch(/A credential grant or server approval policy never substitutes for that approval/i);
    expect(skill).toMatch(/Preserve and surface any approval challenge instead of retrying around it/i);
    expect(skill).toContain("references/operations.generated.md");
  });

  it("verifies the saved result and reports honestly", () => {
    expect(skill).toMatch(/Re-read the record and verify the line and the recomputed totals/i);
    expect(skill).toMatch(/do not claim success from `ok: false`/i);
    expect(skill).toMatch(/tenant-aware formatting, never a hard-coded locale or symbol/i);
    expect(skill).toMatch(/not visible to this credential rather than that it does not exist/i);
  });

  it("never substitutes a provider identifier or the other record type's ID", () => {
    expect(skill).toMatch(/Never substitute a provider identifier, an order\/invoice \*number\*, or an ID belonging to the other record type/i);
    expect(skill).toMatch(/Use canonical Synatra product IDs only/i);
  });
});
