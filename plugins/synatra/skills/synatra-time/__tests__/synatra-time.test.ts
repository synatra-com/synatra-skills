import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const skill = fs.readFileSync(SKILL_PATH, "utf8");

describe("synatra-time scope contract", () => {
  it("covers every time_entries operation on the surface", () => {
    for (const operation of [
      "time_entries.list",
      "time_entries.create",
      "time_entries.create_from_calendar_event",
      "time_entries.update",
      "time_entries.delete",
      "time_entries.confirm_day",
      "time_entries.budget_lines.list",
      "time_entries.project.list",
      "time_entries.work_calendar.get",
      "time_entries.timer.get",
      "time_entries.timer.start",
      "time_entries.timer.stop",
    ]) expect(skill).toContain(operation);
  });

  it("is limited to the caller's own time and never shows money", () => {
    expect(skill).toMatch(/credential user's own time/i);
    expect(skill).toMatch(/never edits a colleague's time/i);
    expect(skill).toMatch(/only to callers with team-wide time visibility/i);
    expect(skill).toMatch(/No rates, costs, or budget money ever appear on this surface/i);
  });
});

describe("synatra-time timesheet workflow", () => {
  it("gathers the work calendar, existing entries, calendar events, and tasks before drafting", () => {
    expect(skill).toContain("time_entries.work_calendar.get");
    expect(skill).toContain("calendar.events.list");
    expect(skill).toContain("synatra-calendar");
    expect(skill).toContain("tasks.list");
    expect(skill).toContain("synatra-tasks");
    expect(skill).toMatch(/Never re-log a day without listing it first/);
  });

  it("drafts the whole period and presents it once for approval", () => {
    expect(skill).toMatch(/draft the WHOLE period, present it ONCE/);
    expect(skill).toMatch(/get one explicit approval/i);
    expect(skill).toMatch(/do not write a partial draft/i);
  });

  it("always uses calendar capture for meetings and deterministic receipt keys otherwise", () => {
    expect(skill).toMatch(/always use `time_entries\.create_from_calendar_event`/);
    expect(skill).toMatch(/do not create a manual entry that duplicates a calendar-captured meeting/);
    expect(skill).toContain("created: false");
    expect(skill).toMatch(/Build each `clientOperationId` \*\*deterministically\*\*/);
    expect(skill).toContain("timesheet:<date>:<source>:<id>:<n>");
    expect(skill).toMatch(/Use the SAME `n` when retrying/);
    expect(skill).toMatch(/Use a new `n` only for a genuinely separate piece of work/);
    expect(skill).toMatch(/Never a random value/);
  });
});

describe("synatra-time double-booking guards", () => {
  it("explains receipt replay and the 409 on a reused key", () => {
    expect(skill).toMatch(/`clientOperationId` is required on `time_entries\.create`/);
    expect(skill).toMatch(/returns the original entry and creates nothing/i);
    expect(skill).toMatch(/refused with \*\*409\*\*/);
    expect(skill).toMatch(/Do not "fix" a 409 by inventing a new key/);
  });

  it("explains a spent key and the never-refused timer stop", () => {
    expect(skill).toMatch(/A deleted entry's key is spent/);
    expect(skill).toContain("CLIENT_OPERATION_ID_SPENT");
    expect(skill).toMatch(/A timer stop is never refused/);
    expect(skill).toContain("exceedsDayCeiling");
    expect(skill).toMatch(/tell the user straight away and ask which entry to correct/);
  });

  it("states the 24-hour day ceiling as a 422", () => {
    expect(skill).toMatch(/A day holds at most 24 hours/);
    expect(skill).toMatch(/\*\*422\*\*/);
    expect(skill).toMatch(/do not split the entry to squeeze it in/i);
  });

  it("forbids a blind confirm and a silent timer replace", () => {
    expect(skill).toMatch(/No blind confirm/);
    expect(skill).toContain("reviewedTrackedMinutes");
    expect(skill).toContain("skipped");
    expect(skill).toMatch(/No silent timer replace/);
    expect(skill).toContain("expectedRunningEntryId");
    expect(skill).toContain("expectedEntryId");
  });
});

describe("synatra-time execution discipline", () => {
  it("keeps capability discovery and approval ahead of every write", () => {
    expect(skill).toContain("<!-- synatra-capability-source -->");
    expect(skill).toContain("--skill synatra-time");
    expect(skill).toMatch(/A credential grant or server approval policy never substitutes for that approval/i);
    expect(skill).toContain("references/operations.generated.md");
  });

  it("verifies the saved result and reports honestly", () => {
    expect(skill).toMatch(/Re-list the period with `time_entries\.list`/);
    expect(skill).toMatch(/do not claim success from `ok: false`/i);
    expect(skill).toMatch(/tenant-aware formatting, never a hard-coded locale/i);
  });
});
