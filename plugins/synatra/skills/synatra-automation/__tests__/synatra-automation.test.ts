import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const skill = fs.readFileSync(SKILL_PATH, "utf8");

describe("synatra-automation scope contract", () => {
  it("covers every automation.* operation", () => {
    for (const operation of [
      "automation.catalog.list",
      "automation.catalog.get",
      "automation.workflows.list",
      "automation.workflows.validate",
      "automation.workflows.preview_schedule",
      "automation.workflows.simulate",
      "automation.workflows.create",
      "automation.workflows.activate",
      "automation.workflows.run",
      "automation.workflows.deactivate",
      "automation.workflows.archive",
      "automation.runs.list",
      "automation.runs.get",
      "automation.runs.cancel",
      "automation.runs.recover",
      "automation.workflows.update",
      "automation.workflows.publish",
      "automation.workflows.revisions.list",
      "automation.workflows.revisions.get",
      "automation.workflows.revisions.restore",
      "automation.workflows.draft.discard",
      "automation.workflows.draft.rebase",
    ]) expect(skill).toContain(operation);
  });

  it("keeps recovery and replay on the person's explicit choice", () => {
    expect(skill).toMatch(/`automation.runs.recover`[^\n]*\*\*only when the person explicitly chooses the action\*\*/);
    expect(skill).toMatch(/replayWhilePaused: true[^\n]*never pick it for the person/);
    expect(skill).toContain("needsAttention=true");
  });

  it("describes the actions whose config schema is open", () => {
    expect(skill).toContain("campaign.prepare_maintenance_draft");
    expect(skill).toContain("second_sunday_after_patch_tuesday");
    expect(skill).toMatch(/consentPolicy.*ask the person, never assume/i);
    expect(skill).toContain("email.find_matches");
  });
});

describe("synatra-automation effect discipline", () => {
  it("keeps validate -> simulate -> activate in order and never calls checks a run", () => {
    expect(skill).toMatch(/Validation is \*\*not a run\*\*/);
    expect(skill).toMatch(/Simulation is \*\*not a run\*\* either/);
    expect(skill).toMatch(/never describe a real run as a "test"/i);
  });

  it("never turns a workflow on or runs it without the person's explicit request", () => {
    expect(skill).toMatch(/created \*\*off\*\*/);
    expect(skill).toMatch(/`automation.workflows.activate` — \*\*only when the person explicitly asks\*\*/);
    expect(skill).toMatch(/`automation.workflows.run` — \*\*only when the person explicitly asks\*\*/);
    expect(skill).toMatch(/does not enrol existing records/i);
  });

  it("recovers from 409s by re-reading, and keeps operationId deterministic", () => {
    expect(skill).toMatch(/409 `WORKFLOW_VERSION_CONFLICT`.*read it again, reapply/i);
    expect(skill).toMatch(/Build it \*\*deterministically\*\*/);
    expect(skill).toMatch(/do not invent a new id to force the write through/i);
  });
});

describe("synatra-automation drafts and versions", () => {
  it("edits a draft, checks the draft, and makes it live only by an explicitly requested publish", () => {
    expect(skill).toMatch(/published version keeps running[^\n]*until you publish/);
    expect(skill).toMatch(/`source: "draft"`/);
    expect(skill).toMatch(/`automation.workflows.publish` — \*\*only when the person explicitly asks\*\*[^\n]*approval of that exact request/);
  });

  it("explains that existing runs stay unchanged on their old version, names what stops on publish with no count, and acknowledges only on acceptance", () => {
    expect(skill).toMatch(/existing runs in progress stay on the version they started on and \*\*do not change\*\*/);
    expect(skill).toMatch(/loop, email-matching, email-forwarding or campaign-preparation step stop/);
    expect(skill).toMatch(/WORKFLOW_PUBLISH_ACK_REQUIRED[^\n]*no count, so never give or guess one[^\n]*acknowledgedSupersession: true/);
  });

  it("runs the published version past a pending draft only on the person's explicit choice", () => {
    expect(skill).toMatch(/`runPublishedVersion: true` only when the person explicitly chooses/);
    expect(skill).toMatch(/WORKFLOW_DRAFT_PENDING/);
    expect(skill).toMatch(/CLIENT_OUT_OF_DATE/);
  });

  it("never publishes a restored version by itself, and warns that discarding a never-published workflow archives it", () => {
    expect(skill).toMatch(/revisions.restore`[^\n]*It never publishes/);
    expect(skill).toMatch(/draft.discard`[^\n]*archives the workflow/);
    expect(skill).toMatch(/executionUserReselect[^\n]*workflow owner[^\n]*Synatra builder/);
  });
});

describe("synatra-automation execution discipline", () => {
  it("keeps capability discovery and approval ahead of every write", () => {
    expect(skill).toContain("<!-- synatra-capability-source -->");
    expect(skill).toContain("--skill synatra-automation");
    expect(skill).toMatch(/A credential grant or server approval policy never substitutes for that approval/i);
    expect(skill).toMatch(/Preserve and surface any approval challenge instead of retrying around it/i);
    expect(skill).toContain("references/operations.generated.md");
  });

  it("reports honestly", () => {
    expect(skill).toMatch(/keep paging until it is false/i);
    expect(skill).toMatch(/not visible, not that it does not exist/i);
    expect(skill).toMatch(/queued, not delivered/i);
    expect(skill).toMatch(/tenant-aware formatting/i);
    expect(skill).not.toMatch(/synatra:[a-z_]+:[a-z_]+/);
  });
});
