import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const skill = fs.readFileSync(SKILL_PATH, "utf8");

describe("synatra-laforge destination contract", () => {
  it("resolves canonical state and stops on ambiguity", () => {
    expect(skill).toMatch(/never inferred from a cached routing alias/i);
    expect(skill).toMatch(/ambiguity, not a ranking problem/i);
    expect(skill).toMatch(/present the smallest distinguishing set and ask the user to choose/i);
    expect(skill).toMatch(/never widen or relax a search until a guess fits/i);
    expect(skill).toContain("synatra-projects");
    expect(skill).toContain("synatra-tasks");
  });

  it("constrains an explicit dispatch stage to the task pipeline", () => {
    expect(skill).toMatch(/Left unset, the server resolves it from the task/i);
    expect(skill).toMatch(/must be a dispatch stage in the task's own pipeline/i);
    expect(skill).toMatch(/a stage from an unrelated pipeline is refused/i);
  });

  it("requires a registered typed job brief", () => {
    expect(skill).toMatch(/Job type and brief/i);
    expect(skill).toMatch(/registered job type/i);
    expect(skill).toMatch(/closed validator/i);
    expect(skill).toMatch(/never carry credentials or user identity/i);
  });
});

describe("synatra-laforge execution selection", () => {
  it("supports optional worker/model selection with an advertised default", () => {
    expect(skill).toMatch(/optional worker and model selections/i);
    expect(skill).toMatch(/single advertised `default-model:\*`/i);
    expect(skill).toMatch(/canonical model\/native-runner pair/i);
    expect(skill).toMatch(/server resolves its native runner/i);
  });

  it("separates coding destinations from general work", () => {
    expect(skill).toMatch(/For coding only, repository and base branch remain server-owned/i);
    expect(skill).toMatch(/General jobs have no repository or worktree destination/i);
    expect(skill).toMatch(/Repository.*coding only/is);
    expect(skill).toMatch(/Plan.*coding only/is);
  });

  it("keeps plan paths task-owned and repository-relative", () => {
    expect(skill).toMatch(/task's closed typed LaForge brief/i);
    expect(skill).toContain("laforge.brief.planPath");
    expect(skill).toMatch(/repository-relative Markdown path/i);
    expect(skill).toMatch(/When this assistant has a resolved checkout.*check that the file exists/is);
    expect(skill).toMatch(/the selected coding worker checks it and refuses a missing or escaping file/i);
    expect(skill).toMatch(/Absolute paths, URLs, and traversal are always refused/i);
  });

  it("uses worker health as the exact catalogue", () => {
    expect(skill).toContain("laforge.workers.list");
    expect(skill).toMatch(/runtime class, worker capability strings/i);
    expect(skill).toContain("supportedModels");
    expect(skill).toContain("supportedRunners");
    expect(skill).toMatch(/Coding workers are `daemon`/i);
    expect(skill).toMatch(/general workers are `bot_host`/i);
    expect(skill).toMatch(/Treat a stale heartbeat as offline/i);
    expect(skill).toMatch(/never silently becomes a different one/i);
  });
});

describe("synatra-laforge dispatch and status", () => {
  it("requires a truthful dispatch receipt and mutation authority", () => {
    for (const field of [
      "workspace and project",
      "task identifier and title",
      "dispatch stage",
      "registered job type",
      "selected worker node",
    ]) expect(skill).toContain(field);
    expect(skill).toMatch(/stop for confirmation, unless the user's instruction already authorised/i);
    expect(skill).toMatch(/the receipt is not ready\. Ask first/i);
  });

  it("does not confuse an HTTP response with a queued run", () => {
    expect(skill).toMatch(/A successful HTTP response is not a queued run/i);
    expect(skill).toMatch(/`dispatched: false` is a no-op/i);
    expect(skill).toMatch(/never describe the run as queued/i);
    expect(skill).toMatch(/`parked: true`/);
  });

  it("surfaces bounded listings and stable artifacts", () => {
    expect(skill).toMatch(/bounded recency window and returns `truncated` and `scanned`/i);
    expect(skill).toMatch(/Never conclude from a truncated listing that a run does not exist/i);
    expect(skill).toMatch(/Artifacts on a run carry a stable identity and type/i);
    expect(skill).toMatch(/short-lived and minted on read/i);
    expect(skill).toMatch(/A null `url` means the artifact has no downloadable URL in the receipt/i);
  });

  it("bounds watch mode", () => {
    expect(skill).toMatch(/bounded polling, not a background job/i);
    expect(skill).toMatch(/Yield immediately when the run completes, fails/i);
    expect(skill).toMatch(/Never poll indefinitely, and never convert a timeout into a retry/i);
  });
});

describe("synatra-laforge human input and control", () => {
  it("reports the observed answer branch", () => {
    expect(skill).toContain("laforge.questions.answer");
    expect(skill).toMatch(/read `runStatus` and `remainingOpen` from the response/i);
    expect(skill).toMatch(/only when `runStatus` became `queued`/i);
    expect(skill).toMatch(/remainingOpen.*stays `awaiting_human` and keeps its lease/is);
    expect(skill).toMatch(/a parked run stays parked/i);
    expect(skill).toMatch(/Never report a requeue you did not observe/i);
  });

  it("uses a fresh claim and does not answer intent questions itself", () => {
    expect(skill).toMatch(/fresh worker claim then resumes from the stored resume context/i);
    expect(skill).toMatch(/the same live process does not pick up where it left off/i);
    expect(skill).toMatch(/Do not paraphrase away a distinction/i);
    expect(skill).toMatch(/do not answer on the user's behalf/i);
  });

  it("keeps run control explicit and non-looping", () => {
    expect(skill).toMatch(/only on an explicit request for that action/i);
    expect(skill).toMatch(/Do not treat control as a recovery reflex/i);
    expect(skill).toMatch(/Never loop retries or invent a retry budget/i);
    expect(skill).toMatch(/LAFORGE_RUN_STATE_REFUSED/);
    expect(skill).toMatch(/never propose deleting a worktree or run directory yourself/i);
  });
});

describe("synatra-laforge typed completion", () => {
  it("documents every supported receipt family", () => {
    expect(skill).toMatch(/Completion is job-specific/i);
    for (const job of [
      "coding",
      "research.brief",
      "document.create",
      "social.post_draft",
    ]) expect(skill).toContain(`**${job}**`);
    expect(skill).toMatch(/validated top-level receipt/i);
    expect(skill).toMatch(/`orchestration\.goal` is deliberately not an available completion type yet/i);
    expect(skill).toMatch(/Do not dispatch or describe it as operational/i);
  });

  it("never merges, deploys, publishes, or bypasses approval", () => {
    expect(skill).toMatch(/Never merge, approve, tag, deploy, or publish social content/i);
    expect(skill).toMatch(/never present a green run as shipped work/i);
    expect(skill).toMatch(/never claims a run, edits a worktree, merges a pull request, deploys/i);
  });

  it("keeps transport and permission inventories out of the skill", () => {
    expect(skill).not.toMatch(/\bsynatra:[a-z]/i);
    expect(skill).not.toMatch(/^\s*curl\b/m);
    expect(skill).not.toMatch(/`(?:GET|POST|PATCH|PUT|DELETE)\s+\//);
    expect(skill).toMatch(/Do not maintain a parallel endpoint or permission inventory here/i);
    expect(skill).toMatch(/Possession of a run identifier is never authority/i);
  });

  it("preserves capability-generator gates", () => {
    expect(skill).toContain("<!-- synatra-capability-source -->");
    expect(skill).toContain(
      '"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-laforge --json',
    );
    expect(skill).toContain(
      "[references/operations.generated.md](references/operations.generated.md)",
    );
  });
});
