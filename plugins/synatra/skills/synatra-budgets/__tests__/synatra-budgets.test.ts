import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const skill = fs.readFileSync(SKILL_PATH, "utf8");

describe("synatra-budgets scope contract", () => {
  it("covers every budgets.* operation", () => {
    for (const operation of [
      "budgets.list",
      "budgets.get",
      "budgets.create",
      "budgets.update",
      "budgets.close",
      "budgets.lines.create",
      "budgets.lines.update",
      "budgets.lines.delete",
      "budgets.next_period.create",
      "budgets.consumption_warnings.list",
      "budgets.service_types.list",
      "resourcing.bookings.list",
      "resourcing.bookings.create",
      "resourcing.bookings.reassign",
      "resourcing.placeholders.list",
      "resourcing.demand.list",
      "resourcing.forecast.list",
      "resourcing.utilisation.list",
    ]) expect(skill).toContain(operation);
  });

  it("states plainly that invoicing and billable write-downs are not on this surface", () => {
    expect(skill).toMatch(/\*\*Not on this surface:\*\* invoicing from budgets, and billable write-downs, releases, or invoice unlinks/i);
    expect(skill).toMatch(/say plainly that this skill cannot do it/i);
    expect(skill).toMatch(/Do not approximate it by editing lines, quantities, or rates/i);
  });

  it("says how to resolve an ID and refuses to guess one", () => {
    expect(skill).toContain("synatra-companies");
    expect(skill).toContain("synatra-projects");
    expect(skill).toMatch(/do not guess an ID/i);
  });
});

describe("synatra-budgets double-booking guard", () => {
  it("requires a deterministic clientOperationId on both creates", () => {
    expect(skill).toMatch(/`budgets.create` and `budgets.lines.create` \*\*require\*\* a `clientOperationId`/i);
    expect(skill).toMatch(/Build the id \*\*deterministically\*\*/i);
    expect(skill).toMatch(/Never use a random id for a write you might retry/i);
  });

  it("treats a 409 as a stop, not a reason to mint a new id", () => {
    expect(skill).toMatch(/refused with a \*\*409\*\*/i);
    expect(skill).toMatch(/do not invent a new id to force the write through/i);
  });

  it("teaches that next_period is idempotent per month", () => {
    expect(skill).toMatch(/\*\*idempotent per month\*\*/i);
    expect(skill).toContain("already-exists");
    expect(skill).toMatch(/Pass `asOfDate` explicitly/i);
  });
});

describe("synatra-budgets server rules", () => {
  it("keeps money as decimal strings", () => {
    expect(skill).toMatch(/decimal \*\*strings\*\* exactly as stored/i);
    expect(skill).toMatch(/you never set a total/i);
  });

  it("surfaces the ownership 404 and the closed-budget refusal", () => {
    expect(skill).toMatch(/answer \*\*404\*\* unless the line belongs to the `budgetId`/i);
    expect(skill).toMatch(/A \*\*closed\*\* budget refuses every edit/i);
    expect(skill).toMatch(/`metadata` and `recurrenceParentId` are not writable/i);
  });
});

describe("synatra-budgets execution discipline", () => {
  it("keeps capability discovery and approval ahead of every write", () => {
    expect(skill).toContain("<!-- synatra-capability-source -->");
    expect(skill).toContain("--skill synatra-budgets");
    expect(skill).toMatch(/A credential grant or server approval policy never substitutes for that approval/i);
    expect(skill).toMatch(/Preserve and surface any approval challenge instead of retrying around it/i);
    expect(skill).toContain("references/operations.generated.md");
  });

  it("verifies the saved result and reports honestly", () => {
    expect(skill).toMatch(/Re-read the budget and verify the lines and the recomputed totals/i);
    expect(skill).toMatch(/do not claim success from `ok: false`/i);
    expect(skill).toMatch(/tenant-aware formatting, never a hard-coded locale or symbol/i);
    expect(skill).toMatch(/not visible to this credential rather than that it does not exist/i);
  });
});
