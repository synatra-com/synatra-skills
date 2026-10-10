import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const skill = fs.readFileSync(SKILL_PATH, "utf8");

describe("synatra-orders scope contract", () => {
  it("covers order and invoice list/read/create plus draft line editing and reordering", () => {
    for (const operation of [
      "orders.list",
      "orders.create",
      "orders.get",
      "orders.line_items.create",
      "orders.line_items.update",
      "orders.line_items.delete",
      "orders.line_items.reorder",
      "invoices.list",
      "invoices.create",
      "invoices.get",
      "invoices.line_items.create",
      "invoices.line_items.update",
      "invoices.line_items.delete",
      "invoices.line_items.reorder",
      "orders.update",
      "invoices.update",
    ]) expect(skill).toContain(operation);
  });

  it("refuses to claim lifecycle or provider authority it does not have", () => {
    expect(skill).toMatch(/does \*\*not\*\* change status, send, void, record a payment, or push anything to Xero/i);
    expect(skill).toMatch(/say so plainly instead of approximating it with a line edit/i);
    expect(skill).toMatch(/it never reaches a provider/i);
    expect(skill).toMatch(/A created record is always a \*\*draft\*\*/i);
  });

  it("says how to resolve an ID and refuses to guess one", () => {
    expect(skill).toContain("synatra-deals");
    expect(skill).toContain("synatra-companies");
    expect(skill).toMatch(/do not guess an ID/i);
  });
});

describe("synatra-orders numbering authority", () => {
  it("states that a workspace- or Xero-owned number cannot be supplied on create", () => {
    expect(skill).toMatch(/Numbering is the workspace's, not yours/i);
    expect(skill).toMatch(/\*\*refused with a 400\*\*, not quietly ignored/i);
    expect(skill).toMatch(/Do not retry with a number/i);
  });

  it("teaches the three invoiceNumberAuthority cases and forbids inventing a number", () => {
    expect(skill).toContain("invoiceNumberAuthority");
    expect(skill).toMatch(/Synatra is allocating it asynchronously/i);
    expect(skill).toMatch(/Xero owns the sequence and will allocate the number later/i);
    expect(skill).toMatch(/never present a blank or invented number as the invoice number/i);
    expect(skill).toMatch(/Never fill in a blank number yourself/i);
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

  it("states that a reorder is all-or-nothing and moves no money", () => {
    expect(skill).toMatch(/every active line item id exactly once/i);
    expect(skill).toMatch(/refused rather than partially applied/i);
    expect(skill).toMatch(/Reordering moves no money/i);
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
